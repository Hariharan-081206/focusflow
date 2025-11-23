# Terraform stub - add provider and resources
terraform {
  required_version = ">= 1.0"
}
provider "aws" {
  region = var.region
}
# Add EKS / resources as needed
