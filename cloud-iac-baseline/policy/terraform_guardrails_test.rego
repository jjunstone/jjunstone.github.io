package main

import rego.v1

test_secure_nsg_passes if {
	count(deny) == 0 with input as {
		"resource_changes": [{
			"address": "module.network.azurerm_network_security_group.app",
			"type": "azurerm_network_security_group",
			"change": {"after": {
				"tags": {"environment": "prod", "owner": "infra-security", "cost_center": "IT-SEC-01"},
				"security_rule": [{
					"name": "AllowHttpsFromVnet",
					"direction": "Inbound",
					"access": "Allow",
					"source_address_prefix": "VirtualNetwork",
					"destination_port_range": "443",
				}],
			}},
		}],
	}
}

test_public_ssh_denied if {
	results := deny with input as {
		"resource_changes": [{
			"address": "module.network.azurerm_network_security_group.app",
			"type": "azurerm_network_security_group",
			"change": {"after": {
				"tags": {"environment": "prod", "owner": "infra-security", "cost_center": "IT-SEC-01"},
				"security_rule": [{
					"name": "AllowSshAny",
					"direction": "Inbound",
					"access": "Allow",
					"source_address_prefix": "*",
					"destination_port_range": "22",
				}],
			}},
		}],
	}
	count(results) == 1
}

test_nsg_plural_arrays_and_port_range_bypass_denied if {
	results := deny with input as {
		"resource_changes": [{
			"address": "module.network.azurerm_network_security_group.app",
			"type": "azurerm_network_security_group",
			"change": {"after": {
				"tags": {"environment": "prod", "owner": "infra-security", "cost_center": "IT-SEC-01"},
				"security_rule": [{
					"name": "AllowPortRangeBypass",
					"direction": "Inbound",
					"access": "Allow",
					"source_address_prefixes": ["10.0.0.0/8", "0.0.0.0/0"],
					"destination_port_ranges": ["443", "20-25"],
				}],
			}},
		}],
	}
	count(results) == 1
}

test_standalone_nsg_rule_rdp_range_denied if {
	results := deny with input as {
		"resource_changes": [{
			"address": "module.network.azurerm_network_security_rule.rdp_bypass",
			"type": "azurerm_network_security_rule",
			"change": {"after": {
				"name": "AllowRdpRange",
				"direction": "Inbound",
				"access": "Allow",
				"source_address_prefix": "Internet",
				"destination_port_range": "3380-3395",
			}},
		}],
	}
	count(results) == 1
}

test_insecure_storage_denied if {
	results := deny with input as {
		"resource_changes": [{
			"address": "module.security.azurerm_storage_account.audit",
			"type": "azurerm_storage_account",
			"change": {"after": {
				"tags": {"environment": "prod", "owner": "infra-security", "cost_center": "IT-SEC-01"},
				"allow_nested_items_to_be_public": true,
				"https_traffic_only_enabled": false,
				"min_tls_version": "TLS1_0",
				"public_network_access_enabled": true,
			}},
		}],
	}
	count(results) == 4
}

test_key_vault_without_purge_protection_denied if {
	results := deny with input as {
		"resource_changes": [{
			"address": "module.security.azurerm_key_vault.main",
			"type": "azurerm_key_vault",
			"change": {"after": {
				"tags": {"environment": "prod", "owner": "infra-security", "cost_center": "IT-SEC-01"},
				"purge_protection_enabled": false,
				"rbac_authorization_enabled": true,
				"public_network_access_enabled": false,
			}},
		}],
	}
	count(results) == 1
}

test_key_vault_public_network_access_denied if {
	results := deny with input as {
		"resource_changes": [{
			"address": "module.security.azurerm_key_vault.main",
			"type": "azurerm_key_vault",
			"change": {"after": {
				"tags": {"environment": "prod", "owner": "infra-security", "cost_center": "IT-SEC-01"},
				"purge_protection_enabled": true,
				"rbac_authorization_enabled": true,
				"public_network_access_enabled": true,
			}},
		}],
	}
	count(results) == 1
}

test_missing_governance_tags_denied if {
	results := deny with input as {
		"resource_changes": [{
			"address": "azurerm_resource_group.baseline",
			"type": "azurerm_resource_group",
			"change": {"after": {
				"tags": {"environment": "prod"},
			}},
		}],
	}
	count(results) == 2
}

test_secure_storage_and_kv_pass if {
	count(deny) == 0 with input as {
		"resource_changes": [
			{
				"address": "module.security.azurerm_storage_account.audit",
				"type": "azurerm_storage_account",
				"change": {"after": {
					"tags": {"environment": "prod", "owner": "infra-security", "cost_center": "IT-SEC-01"},
					"allow_nested_items_to_be_public": false,
					"https_traffic_only_enabled": true,
					"min_tls_version": "TLS1_2",
					"public_network_access_enabled": false,
				}},
			},
			{
				"address": "module.security.azurerm_key_vault.main",
				"type": "azurerm_key_vault",
				"change": {"after": {
					"tags": {"environment": "prod", "owner": "infra-security", "cost_center": "IT-SEC-01"},
					"purge_protection_enabled": true,
					"rbac_authorization_enabled": true,
					"public_network_access_enabled": false,
				}},
			},
		],
	}
}
