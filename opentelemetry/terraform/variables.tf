variable "prefix" {
  description = "Prefix for all resources"
  type        = string
}

variable "location" {
  description = "Azure region"
  type        = string
}

variable "subscription_id" {
  description = "Azure Subscription ID"
  type        = string
}

variable "tenant_id" {
  description = "The Azure AD tenant ID"
  type        = string
}

# Storage Account Variables
variable "storage_account_tier" {
  description = "The tier to use for this storage account"
  type        = string
}

variable "storage_account_replication_type" {
  description = "The type of replication to use for this storage account"
  type        = string
}

variable "storage_account_kind" {
  description = "The kind of storage account"
  type        = string
}

variable "storage_account_access_tier" {
  description = "The access tier for the storage account"
  type        = string
}
