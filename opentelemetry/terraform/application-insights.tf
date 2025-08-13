# Application Insights
resource "azurerm_application_insights" "ai" {
  name                = var.prefix
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
  workspace_id        = azurerm_log_analytics_workspace.law.id
  application_type    = "Node.JS"

  tags = {
    Environment = "Demo"
    Purpose     = "OpenTelemetry"
  }
}

# Log Analytics Workspace
resource "azurerm_log_analytics_workspace" "law" {
  name                = "${var.prefix}-workspace"
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
  sku                 = "PerGB2018"
  retention_in_days   = 30

  tags = {
    Environment = "Demo"
    Purpose     = "OpenTelemetry"
  }
}

# Diagnostic Settings for Application Insights
resource "azurerm_monitor_diagnostic_setting" "ai_diagnostics" {
  name               = "${var.prefix}-ai-diagnostics"
  target_resource_id = azurerm_application_insights.ai.id
  storage_account_id = azurerm_storage_account.storage.id

  enabled_log {
    category = "AppAvailabilityResults"
  }

  enabled_log {
    category = "AppBrowserTimings"
  }

  enabled_log {
    category = "AppEvents"
  }

  enabled_log {
    category = "AppMetrics"
  }

  enabled_log {
    category = "AppDependencies"
  }

  enabled_log {
    category = "AppExceptions"
  }

  enabled_log {
    category = "AppPageViews"
  }

  enabled_log {
    category = "AppPerformanceCounters"
  }

  enabled_log {
    category = "AppRequests"
  }

  enabled_log {
    category = "AppSystemEvents"
  }

  enabled_log {
    category = "AppTraces"
  }

  metric {
    category = "AllMetrics"
    enabled  = true
  }
}
