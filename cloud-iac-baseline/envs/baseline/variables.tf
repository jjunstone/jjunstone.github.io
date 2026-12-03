variable "location" {
  description = "Azure region for baseline deployment"
  type        = string
  default     = "koreacentral"
}

variable "environment" {
  description = "Deployment environment identifier"
  type        = string
  default     = "prod"

  validation {
    condition     = contains(["dev", "stg", "prod"], var.environment)
    error_message = "environment must be one of: dev, stg, prod."
  }
}

variable "project_name" {
  description = "Short workload identifier used in naming conventions"
  type        = string
  default     = "corp-ops"
}

variable "tenant_id" {
  description = "Entra ID tenant UUID for Key Vault RBAC binding"
  type        = string
  default     = "00000000-0000-0000-0000-000000000000"
}

variable "owner" {
  description = "Owning team tag"
  type        = string
  default     = "infra-security"
}

variable "cost_center" {
  description = "Cost center code tag"
  type        = string
  default     = "IT-SEC-01"
}
