import json
import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent


def _port_spec_exposes_restricted(spec: str | None) -> bool:
    if not spec:
        return False
    if spec == "*":
        return True
    restricted = (22, 3389)
    if "-" in spec:
        parts = spec.split("-")
        if len(parts) == 2 and parts[0].isdigit() and parts[1].isdigit():
            low, high = int(parts[0]), int(parts[1])
            return any(low <= p <= high for p in restricted)
        return False
    return spec.isdigit() and int(spec) in restricted


def _is_public_source(rule: dict) -> bool:
    public_sources = {"*", "0.0.0.0/0", "Internet"}
    if rule.get("source_address_prefix") in public_sources:
        return True
    return any(p in public_sources for p in (rule.get("source_address_prefixes") or []))


def _exposes_restricted_port(rule: dict) -> bool:
    if _port_spec_exposes_restricted(rule.get("destination_port_range")):
        return True
    return any(_port_spec_exposes_restricted(p) for p in (rule.get("destination_port_ranges") or []))


def evaluate_plan_python_mirror(plan: dict) -> list[str]:
    """Deterministic mirror of policy/terraform_guardrails.rego for zero-binary verification."""
    required_tags = ("environment", "owner", "cost_center")
    taggable = {
        "azurerm_resource_group",
        "azurerm_virtual_network",
        "azurerm_network_security_group",
        "azurerm_storage_account",
        "azurerm_key_vault",
        "azurerm_log_analytics_workspace",
    }
    violations: list[str] = []
    for rc in plan.get("resource_changes", []):
        rtype = rc["type"]
        addr = rc["address"]
        after = rc["change"]["after"]

        if rtype == "azurerm_network_security_group":
            for rule in after.get("security_rule", []):
                if (
                    rule.get("direction") == "Inbound"
                    and rule.get("access") == "Allow"
                    and _is_public_source(rule)
                    and _exposes_restricted_port(rule)
                ):
                    violations.append(f"NET-001 [{addr}:{rule.get('name')}]")

        if rtype == "azurerm_network_security_rule":
            if (
                after.get("direction") == "Inbound"
                and after.get("access") == "Allow"
                and _is_public_source(after)
                and _exposes_restricted_port(after)
            ):
                violations.append(f"NET-001 [{addr}:{after.get('name')}]")

        if rtype == "azurerm_storage_account":
            if after.get("allow_nested_items_to_be_public") is True:
                violations.append(f"STG-001-public [{addr}]")
            if after.get("https_traffic_only_enabled") is False:
                violations.append(f"STG-001-https [{addr}]")
            if after.get("min_tls_version") != "TLS1_2":
                violations.append(f"STG-002 [{addr}]")
            if after.get("public_network_access_enabled") is not False:
                violations.append(f"STG-003 [{addr}]")

        if rtype == "azurerm_key_vault":
            if after.get("purge_protection_enabled") is not True:
                violations.append(f"KV-001-purge [{addr}]")
            if after.get("rbac_authorization_enabled") is not True:
                violations.append(f"KV-001-rbac [{addr}]")
            if after.get("public_network_access_enabled") is not False:
                violations.append(f"KV-002 [{addr}]")

        if rtype in taggable:
            tags = after.get("tags") or {}
            for req in required_tags:
                if not tags.get(req):
                    violations.append(f"GOV-001 [{addr}:{req}]")
    return violations


class TestIacBaseline(unittest.TestCase):
    def test_terraform_files_exist_and_balanced_braces(self):
        tf_files = list(ROOT.rglob("*.tf"))
        self.assertGreaterEqual(len(tf_files), 8)
        for tf in tf_files:
            text = tf.read_text(encoding="utf-8")
            self.assertEqual(text.count("{"), text.count("}"), f"Unbalanced braces in {tf}")
            self.assertTrue(text.endswith("\n"), f"Missing trailing newline in {tf}")

    def test_security_module_wires_diagnostic_settings_to_log_analytics(self):
        sec_tf = (ROOT / "modules/security/main.tf").read_text(encoding="utf-8")
        self.assertIn('resource "azurerm_monitor_diagnostic_setting" "key_vault"', sec_tf)
        self.assertIn('resource "azurerm_monitor_diagnostic_setting" "storage"', sec_tf)
        self.assertIn("enabled_log", sec_tf)
        self.assertIn("enabled_metric", sec_tf)

    def test_rego_policies_cover_all_rule_ids(self):
        rego = (ROOT / "policy/terraform_guardrails.rego").read_text(encoding="utf-8")
        for rule_id in ("NET-001", "STG-001", "STG-002", "STG-003", "KV-001", "KV-002", "GOV-001"):
            self.assertIn(rule_id, rego)

    def test_secure_plan_has_zero_violations(self):
        plan = json.loads((ROOT / "samples/plan_secure.json").read_text(encoding="utf-8"))
        self.assertEqual(evaluate_plan_python_mirror(plan), [])

    def test_insecure_plan_catches_all_expected_violations(self):
        plan = json.loads((ROOT / "samples/plan_insecure.json").read_text(encoding="utf-8"))
        violations = evaluate_plan_python_mirror(plan)
        self.assertEqual(len(violations), 12)
        joined = "\n".join(violations)
        for code in ("NET-001", "STG-001", "STG-002", "STG-003", "KV-001", "KV-002", "GOV-001"):
            self.assertIn(code, joined)


if __name__ == "__main__":
    unittest.main()
