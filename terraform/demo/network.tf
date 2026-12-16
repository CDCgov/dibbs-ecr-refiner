# Spoke network for the Container Apps environment, peered to the shared
# dibbs.tools hub so the hub Application Gateway can reach the application by
# private FQDN.
resource "azurerm_virtual_network" "refiner" {
  name                = "${var.resource_group_name}-network"
  location            = var.location
  resource_group_name = data.azurerm_resource_group.refiner.name
  address_space       = var.address_space
  tags                = var.tags
}

resource "azurerm_subnet" "aca" {
  name                 = "${var.resource_group_name}-aca"
  resource_group_name  = data.azurerm_resource_group.refiner.name
  virtual_network_name = azurerm_virtual_network.refiner.name
  address_prefixes     = [var.aca_subnet_prefix]

  delegation {
    name = "aca"

    service_delegation {
      name    = "Microsoft.App/environments"
      actions = ["Microsoft.Network/virtualNetworks/subnets/join/action"]
    }
  }
}

# Both directions of the peering are owned here so the hub configuration in
# dibbs-tf-envs does not need to know about this spoke.
resource "azurerm_virtual_network_peering" "refiner_to_hub" {
  name                      = "${var.resource_group_name}-to-hub"
  resource_group_name       = data.azurerm_resource_group.refiner.name
  virtual_network_name      = azurerm_virtual_network.refiner.name
  remote_virtual_network_id = data.azurerm_virtual_network.hub.id
  allow_forwarded_traffic   = true
}

resource "azurerm_virtual_network_peering" "hub_to_refiner" {
  name                      = "hub-to-${var.resource_group_name}"
  resource_group_name       = data.azurerm_virtual_network.hub.resource_group_name
  virtual_network_name      = data.azurerm_virtual_network.hub.name
  remote_virtual_network_id = azurerm_virtual_network.refiner.id
  allow_forwarded_traffic   = true
}

# The environment uses an internal load balancer, so its default domain only
# resolves through this private zone. Linking the zone to the hub VNet is what
# lets the hub Application Gateway use the container app FQDN as a backend.
resource "azurerm_private_dns_zone" "aca" {
  name                = azurerm_container_app_environment.refiner.default_domain
  resource_group_name = data.azurerm_resource_group.refiner.name
  tags                = var.tags
}

resource "azurerm_private_dns_a_record" "aca_wildcard" {
  name                = "*"
  private_dns_zone_id = azurerm_private_dns_zone.aca.id
  ttl                 = 300
  records             = [azurerm_container_app_environment.refiner.static_ip_address]
}

resource "azurerm_private_dns_a_record" "aca_apex" {
  name                = "@"
  private_dns_zone_id = azurerm_private_dns_zone.aca.id
  ttl                 = 300
  records             = [azurerm_container_app_environment.refiner.static_ip_address]
}

resource "azurerm_private_dns_zone_virtual_network_link" "refiner" {
  name                = "${var.resource_group_name}-link"
  private_dns_zone_id = azurerm_private_dns_zone.aca.id
  virtual_network_id  = azurerm_virtual_network.refiner.id
  tags                = var.tags
}

resource "azurerm_private_dns_zone_virtual_network_link" "hub" {
  name                = "hub-link"
  private_dns_zone_id = azurerm_private_dns_zone.aca.id
  virtual_network_id  = data.azurerm_virtual_network.hub.id
  tags                = var.tags
}
