# Storage Account
resource "azurerm_storage_account" "storage" {
  name                     = "${replace(var.prefix, "-", "")}storage"
  resource_group_name      = azurerm_resource_group.rg.name
  location                 = azurerm_resource_group.rg.location
  account_tier             = var.storage_account_tier
  account_replication_type = var.storage_account_replication_type
  account_kind             = var.storage_account_kind
  access_tier              = var.storage_account_access_tier

  # Enable blob versioning and change feed for better monitoring
  blob_properties {
    versioning_enabled  = true
    change_feed_enabled = true

    # Container delete retention policy
    container_delete_retention_policy {
      days = 7
    }

    # Blob delete retention policy
    delete_retention_policy {
      days = 7
    }
  }

  tags = {
    Environment = "Demo"
    Purpose     = "OpenTelemetry"
  }
}

# Storage Container for logs
resource "azurerm_storage_container" "logs_container" {
  name                  = "application-insights-logs"
  storage_account_name  = azurerm_storage_account.storage.name
  container_access_type = "private"
}
