import { hasPermission } from '@/helpers/permission.js';

export const menuItems = [
    {
        id: 0,
        label: "menuitems.menu.text",
        isTitle: true,
        link: "#",
        hasPermission: hasPermission(['dashboard-view'])
    },
    {
        id: 1,
        label: "Dashboard",
        icon: "bx-home",
        link: "/dashboard",
        hasPermission: hasPermission(['dashboard-view'])
    },
    {
        id: 1,
        label: "Order",
        icon: "bx-cart",
        link: "/orders",
        hasPermission: hasPermission(['order-all', 'order-view'])
    },
    {
        id: 1,
        label: "Customers",
        icon: "bx-user",
        link: "/customers",
        hasPermission: hasPermission(['customers-all', 'customers-view'])
    },
    {
        id: 2,
        label: "Products",
        icon: "bx-box",
        link: "/products",
        hasPermission: hasPermission(['products-all', 'products-view'])
    },
    {
        id: 2,
        label: "Order Products",
        icon: "bxs-truck",
        link: "/order-products",
        hasPermission: hasPermission(['order-product-all', 'order-product-view'])
    },
    {
        id: 3,
        label: "Expenses",
        icon: "bx-receipt",
        link: "/expenses",
        hasPermission: hasPermission(['expenses-all', 'expenses-view'])
    },
    {
        id: 4,
        label: "Bills",
        icon: "bx-money",
        link: "/bills",
        hasPermission: hasPermission(['bills-all', 'bills-view'])
    },
    {
        id: 5,
        label: "Transfers",
        icon: "bx-transfer",
        link: "/transfers",
        hasPermission: hasPermission(['transfers-all', 'transfers-view'])
    },
    {
        id: 6,
        label: "Payments",
        icon: "bx-credit-card",
        link: "/payments",
        hasPermission: hasPermission(['payments-all', 'payments-view'])
    },
    {
        id: 7,
        label: "DB Sync",
        icon: "bx-sync",
        hasPermission: hasPermission(['import-orders-all', 'import-orders-view']) || hasPermission(['import-products-all', 'import-products-view']) || hasPermission(['import-product-orders-all', 'import-product-orders-view']) || hasPermission(['import-expenses-all', 'import-expenses-view']),
        subItems: [
            {
                id: 7,
                label: "Import Orders",
                isTitle: false,
                link: "/db-sync/import-orders",
                parentId: 6,
                hasPermission: hasPermission(['import-orders-all', 'import-orders-view'])
            },
            {
                id: 8,
                label: "Import Products",
                isTitle: false,
                link: "/db-sync/import-products",
                parentId: 6,
                hasPermission: hasPermission(['import-products-all', 'import-products-view'])
            },
            {
                id: 8,
                label: "Import Product Orders",
                isTitle: false,
                link: "/db-sync/import-product-orders",
                parentId: 6,
                hasPermission: hasPermission(['import-product-orders-all', 'import-product-orders-view'])
            },
            {
                id: 9,
                label: "Import Expenses",
                isTitle: false,
                link: "/db-sync/import-expenses",
                parentId: 6,
                hasPermission: hasPermission(['import-expenses-all', 'import-expenses-view'])
            },
            {
                id: 10,
                label: "Import Expenses Fulfillment",
                isTitle: false,
                link: "/db-sync/import-expenses-order-fulfillment",
                parentId: 6,
                hasPermission: hasPermission(['import-expenses-all', 'import-expenses-view'])
            },
            {
                id: 11,
                label: "Import Payments",
                isTitle: false,
                link: "/db-sync/import-payments",
                parentId: 6,
                hasPermission: hasPermission(['import-payments-all', 'import-payments-view'])
            },
        ]
    },
    {
        id: 7,
        label: "menuitems.settings.text",
        icon: "bx-user",
        hasPermission: hasPermission(['users-all', 'users-view']) || hasPermission(['roles-all', 'roles-view']),
        subItems: [
            {
                id: 8,
                label: "menuitems.settings.list.users",
                isTitle: false,
                link: "/users",
                parentId: 7,
                hasPermission: hasPermission(['users-all', 'users-view'])
            },
            {
                id: 9,
                label: "menuitems.settings.list.roles",
                isTitle: false,
                link: "/roles",
                parentId: 7,
                hasPermission: hasPermission(['roles-all', 'roles-view'])
            },
            {
                id: 10,
                label: "menuitems.settings.list.permissions",
                isTitle: false,
                link: "/permissions",
                parentId: 7,
                hasPermission: hasPermission(['permissions-all', 'permissions-view'])
            },
        ]
    },
    {
        id: 11,
        label: "Settings",
        icon: "bx-wrench",
        hasPermission: hasPermission(['accounts-all', 'accounts-view']) || hasPermission(['statuses-all', 'statuses-view']) || hasPermission(['order-statuses-all', 'order-statuses-view'])|| hasPermission(['payment-types-all', 'payment-types-view']) || hasPermission(['utilities-all', 'utilities-view']) || hasPermission(['expense-types-all', 'expense-types-view']) || hasPermission(['shipping-services-all', 'shipping-services-view']),
        subItems: [
            {
                id: 12,
                label: "Accounts",
                isTitle: false,
                link: "/settings/accounts",
                parentId: 11,
                hasPermission: hasPermission(['accounts-all', 'accounts-view'])
            },
            {
                id: 13,
                label: "Statuses",
                isTitle: false,
                link: "/settings/statuses",
                parentId: 11,
                hasPermission: hasPermission(['statuses-all', 'statuses-view'])
            },
            {
                id: 14,
                label: "Order Statuses",
                isTitle: false,
                link: "/settings/order-statuses",
                parentId: 11,
                hasPermission: hasPermission(['order-statuses-all', 'order-statuses-view'])
            },
            {
                id: 15,
                label: "Payment Types",
                isTitle: false,
                link: "/settings/payment-types",
                parentId: 11,
                hasPermission: hasPermission(['payment-types-all', 'payment-types-view'])
            },
            {
                id: 16,
                label: "Utilities",
                isTitle: false,
                link: "/settings/utilities",
                parentId: 11,
                hasPermission: hasPermission(['utilities-all', 'utilities-view'])
            },
            {
                id: 17,
                label: "Expense types",
                isTitle: false,
                link: "/settings/expense-types",
                parentId: 11,
                hasPermission: hasPermission(['expense-types-all', 'expense-types-view'])
            },
            {
                id: 18,
                label: "Shipping Services",
                isTitle: false,
                link: "/settings/shipping-services",
                parentId: 11,
                hasPermission: hasPermission(['shipping-services-all', 'shipping-services-view'])
            },
        ]
    },
];