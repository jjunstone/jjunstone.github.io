package main

import rego.v1

restricted_ports := {"22", "3389", "*"}
public_sources := {"*", "0.0.0.0/0", "Internet"}
required_tags := {"environment", "owner", "cost_center"}

# NET-001: Block public SSH/RDP inbound rules on Azure NSG
deny contains msg if {
	rc := input.resource_changes[_]
	rc.type == "azurerm_network_security_group"
	rule := rc.change.after.security_rule[_]
	rule.direction == "Inbound"
	rule.access == "Allow"
	rule.source_address_prefix in public_sources
	rule.destination_port_range in restricted_ports
	msg := sprintf("NET-001 [%s]: NSG rule '%s' exposes port %s to %s", [rc.address, rule.name, rule.destination_port_range, rule.source_address_prefix])
}

# STG-001: Block public blob access or HTTP traffic on Storage Account
deny contains msg if {
	rc := input.resource_changes[_]
	rc.type == "azurerm_storage_account"
	after := rc.change.after
	after.allow_nested_items_to_be_public == true
	msg := sprintf("STG-001 [%s]: storage account allows public blob access", [rc.address])
}

deny contains msg if {
	rc := input.resource_changes[_]
	rc.type == "azurerm_storage_account"
	after := rc.change.after
	after.https_traffic_only_enabled == false
	msg := sprintf("STG-001 [%s]: storage account does not enforce HTTPS-only traffic", [rc.address])
}

# STG-002: Enforce TLS 1.2 minimum on Storage Account
deny contains msg if {
	rc := input.resource_changes[_]
	rc.type == "azurerm_storage_account"
	after := rc.change.after
	after.min_tls_version != "TLS1_2"
	msg := sprintf("STG-002 [%s]: storage account min_tls_version must be TLS1_2 (got %s)", [rc.address, after.min_tls_version])
}

# KV-001: Enforce Purge Protection and RBAC Authorization on Key Vault
deny contains msg if {
	rc := input.resource_changes[_]
	rc.type == "azurerm_key_vault"
	after := rc.change.after
	after.purge_protection_enabled != true
	msg := sprintf("KV-001 [%s]: Key Vault must enable purge_protection_enabled", [rc.address])
}

deny contains msg if {
	rc := input.resource_changes[_]
	rc.type == "azurerm_key_vault"
	after := rc.change.after
	after.rbac_authorization_enabled != true
	msg := sprintf("KV-001 [%s]: Key Vault must enable rbac_authorization_enabled", [rc.address])
}

# GOV-001: Enforce mandatory governance tags on taggable resources
deny contains msg if {
	rc := input.resource_changes[_]
	rc.type in {
		"azurerm_resource_group",
		"azurerm_virtual_network",
		"azurerm_network_security_group",
		"azurerm_storage_account",
		"azurerm_key_vault",
		"azurerm_log_analytics_workspace",
	}
	tags := object.get(rc.change.after, "tags", {})
	req := required_tags[_]
	not tags[req]
	msg := sprintf("GOV-001 [%s]: missing required governance tag '%s'", [rc.address, req])
}
