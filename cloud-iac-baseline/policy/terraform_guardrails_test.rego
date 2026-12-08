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
			}},
		}],
	}
	count(results) == 3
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
