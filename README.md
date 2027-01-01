# Infrangible Catalog Product Option Relation Hyvä

Applies the relations between the values of custom options on the product page of stores with a Hyvä theme, like
[Catalog Product Option Relation](https://www.infrangible.dev/modules/catalog-product-option-relation) in Luma.

## Features

- Values are enabled, disabled, shown and hidden with each selection.
- Values that become unavailable are deselected, and the price is updated.
- Relations can depend on each other.
- Works with drop-downs, multiple selects, radio buttons and checkboxes.

## How it works

The relations, their pages in the admin and the check in the cart are in the base module. This module replaces its template
for the product page, and adds the script. It works with the CSP version of the theme, too.

Safari shows hidden entries of drop-downs as disabled entries.

## Configuration

Infrangible > Product Option Relation > Manage, see the base module.

## Requirements

- Magento Open Source or Adobe Commerce 2.4.6 or newer
- PHP 8.1 or newer
- Hyvä Theme 1.3.11 or newer
- `infrangible/m2-catalog-product-option-relation` 2.1

## Installation

```bash
composer require infrangible/m2-catalog-product-option-relation-hyva
bin/magento module:enable Infrangible_CatalogProductOptionRelationHyva
bin/magento setup:upgrade
```

In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy`.

## License

Infrangible Catalog Product Option Relation Hyvä is licensed under the MIT License - see the LICENSE file for details.
