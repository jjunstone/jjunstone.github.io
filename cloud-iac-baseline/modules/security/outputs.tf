output "log_analytics_workspace_id" {
  value = azurerm_log_analytics_workspace.central.id
}

output "key_vault_id" {
  value = azurerm_key_vault.main.id
}

output "audit_storage_account_id" {
  value = azurerm_storage_account.audit.id
}
