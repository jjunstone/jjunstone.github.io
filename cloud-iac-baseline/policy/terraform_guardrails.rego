package main

import rego.v1

restricted_port_nums := {22, 3389}
public_sources := {"*", "0.0.0.0/0", "Internet"}
required_tags := {"environment", "owner", "cost_center"}

is_public_source(rule) if {
	rule.source_address_prefix in public_sources
}

is_public_source(rule) if {
	some prefix in rule.source_address_prefixes
	prefix in public_sources
}

port_spec_exposes_restricted(spec) if {
	spec == "*"
}

port_spec_exposes_restricted(spec) if {
	regex.match("^[0-9]+$", spec)
	port := to_number(spec)
	port in restricted_port_nums
}

port_spec_exposes_restricted(spec) if {
	contains(spec, "-")
	parts := split(spec, "-")
	count(parts) == 2
	regex.match("^[0-9]+$", parts[0])
	regex.match("^[0-9]+$", parts[1])
	low := to_number(parts[0])
	high := to_number(parts[1])
	some target in restricted_port_nums
	low <= target
	target <= high
}

exposes_restricted_port(rule) if {
	port_spec_exposes_restricted(rule.destination_port_range)
}

exposes_restricted_port(rule) if {
	some spec in rule.destination_port_ranges
	port_spec_exposes_restricted(spec)
}

# NET-001: Block public SSH/RDP inbound rules on Azure NSG (single, plural arrays, or ranges)
deny contains msg if {
	some rc in input.resource_changes
	rc.type == "azurerm_network_security_group"
	some rule in rc.change.after.security_rule
	rule.direction == "Inbound"
	rule.access == "Allow"
	is_public_source(rule)
	exposes_restricted_port(rule)
	msg := sprintf("NET-001 [%s]: NSG rule '%s' exposes restricted management port (SSH/RDP) to public internet", [rc.address, rule.name])
}

# NET-001: Also block standalone azurerm_network_security_rule bypasses
deny contains msg if {
	some rc in input.resource_changes
	rc.type == "azurerm_network_security_rule"
	rule := rc.change.after
	rule.direction == "Inbound"
	rule.access == "Allow"
	is_public_source(rule)
	exposes_restricted_port(rule)
	msg := sprintf("NET-001 [%s]: standalone NSG rule '%s' exposes restricted management port (SSH/RDP) to public internet", [rc.address, rule.name])
}

# STG-001: Block public blob access or HTTP traffic on Storage Account
deny contains msg if {
	some rc in input.resource_changes
	rc.type == "azurerm_storage_account"
	after := rc.change.after
	after.allow_nested_items_to_be_public == true
	msg := sprintf("STG-001 [%s]: storage account allows public blob access", [rc.address])
}

deny contains msg if {
	some rc in input.resource_changes
	rc.type == "azurerm_storage_account"
	after := rc.change.after
	after.https_traffic_only_enabled == false
	msg := sprintf("STG-001 [%s]: storage account does not enforce HTTPS-only traffic", [rc.address])
}

# STG-002: Enforce TLS 1.2 minimum on Storage Account
deny contains msg if {
	some rc in input.resource_changes
	rc.type == "azurerm_storage_account"
	after := rc.change.after
	after.min_tls_version != "TLS1_2"
	msg := sprintf("STG-002 [%s]: storage account min_tls_version must be TLS1_2 (got %s)", [rc.address, after.min_tls_version])
}

# STG-003: Disable public network access on audit Storage Account
deny contains msg if {
	some rc in input.resource_changes
	rc.type == "azurerm_storage_account"
	after := rc.change.after
	after.public_network_access_enabled != false
	msg := sprintf("STG-003 [%s]: storage account must set public_network_access_enabled = false", [rc.address])
}

# KV-001: Enforce Purge Protection and RBAC Authorization on Key Vault
deny contains msg if {
	some rc in input.resource_changes
	rc.type == "azurerm_key_vault"
	after := rc.change.after
	after.purge_protection_enabled != true
	msg := sprintf("KV-001 [%s]: Key Vault must enable purge_protection_enabled", [rc.address])
}

deny contains msg if {
	some rc in input.resource_changes
	rc.type == "azurerm_key_vault"
	after := rc.change.after
	after.rbac_authorization_enabled != true
	msg := sprintf("KV-001 [%s]: Key Vault must enable rbac_authorization_enabled", [rc.address])
}

# KV-002: Disable public network access on Key Vault
deny contains msg if {
	some rc in input.resource_changes
	rc.type == "azurerm_key_vault"
	after := rc.change.after
	after.public_network_access_enabled != false
	msg := sprintf("KV-002 [%s]: Key Vault must set public_network_access_enabled = false", [rc.address])
}

# GOV-001: Enforce mandatory governance tags on taggable resources
deny contains msg if {
	some rc in input.resource_changes
	rc.type in {
		"azurerm_resource_group",
		"azurerm_virtual_network",
		"azurerm_network_security_group",
		"azurerm_storage_account",
		"azurerm_key_vault",
		"azurerm_log_analytics_workspace",
	}
	tags := object.get(rc.change.after, "tags", {})
	some req in required_tags
	not tags[req]
	msg := sprintf("GOV-001 [%s]: missing required governance tag '%s'", [rc.address, req])
}
