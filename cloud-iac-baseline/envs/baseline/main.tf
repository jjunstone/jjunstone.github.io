locals {
  common_tags = {
    environment = var.environment
    owner       = var.owner
    cost_center = var.cost_center
    managed_by  = "terraform"
  }
}

resource "azurerm_resource_group" "baseline" {
  name     = "rg-${var.project_name}-${var.environment}-krc"
  location = var.location
  tags     = local.common_tags
}

module "network" {
  source = "../../modules/network"

  resource_group_name = azurerm_resource_group.baseline.name
  location            = azurerm_resource_group.baseline.location
  project_name        = var.project_name
  environment         = var.environment
  vnet_cidr           = "10.20.0.0/16"
  app_subnet_cidr     = "10.20.1.0/24"
  pe_subnet_cidr      = "10.20.2.0/24"
  tags                = local.common_tags
}

module "security" {
  source = "../../modules/security"

  resource_group_name = azurerm_resource_group.baseline.name
  location            = azurerm_resource_group.baseline.location
  project_name        = var.project_name
  environment         = var.environment
  tenant_id           = var.tenant_id
  tags                = local.common_tags
}
