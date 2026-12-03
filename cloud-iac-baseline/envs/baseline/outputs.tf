output "resource_group_name" {
  description = "Name of the baseline resource group"
  value       = azurerm_resource_group.baseline.name
}

output "vnet_id" {
  description = "Virtual network resource ID"
  value       = module.network.vnet_id
}

output "log_analytics_workspace_id" {
  description = "Central Log Analytics workspace ID"
  value       = module.security.log_analytics_workspace_id
}
