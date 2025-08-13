output "application_insights_instrumentation_key" {
  description = "Application Insights Instrumentation Key"
  value       = azurerm_application_insights.ai.instrumentation_key
  sensitive   = true
}

output "application_insights_connection_string" {
  description = "Application Insights Connection String"
  value       = azurerm_application_insights.ai.connection_string
  sensitive   = true
}

output "resource_group_name" {
  description = "Resource Group Name"
  value       = azurerm_resource_group.rg.name
}

output "application_insights_name" {
  description = "Application Insights Name"
  value       = azurerm_application_insights.ai.name
}

# Storage Account Outputs
output "storage_account_name" {
  description = "Storage Account Name"
  value       = azurerm_storage_account.storage.name
}

output "storage_account_primary_access_key" {
  description = "Storage Account Primary Access Key"
  value       = azurerm_storage_account.storage.primary_access_key
  sensitive   = true
}

output "storage_account_primary_connection_string" {
  description = "Storage Account Primary Connection String"
  value       = azurerm_storage_account.storage.primary_connection_string
  sensitive   = true
}

output "storage_container_name" {
  description = "Storage Container Name for logs"
  value       = azurerm_storage_container.logs_container.name
}
