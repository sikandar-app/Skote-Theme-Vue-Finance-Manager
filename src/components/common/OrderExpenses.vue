<template>
    <div v-if="expenses && expenses.length" class="expenses-table">
        <table>
            <thead>
                <tr>
                    <th>Product Name</th>
                    <th>Cost</th>
                    <th>Quantity</th>
                    <th>Extra Costs</th>
                    <th>Net Amount</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(expense, index) in expenses" :key="index">
                    <td>{{ expense.product_name }}</td>
                    <td>{{ $helpers.formatCurrency(expense.amount) }}</td>
                    <td>{{ expense.quantity }}</td>
                    <td>
                        {{ $helpers.formatCurrency( Number(expense.printing_cost) + Number(expense.misc_cost) + Number(expense.packaging_cost)) }}
                    </td>
                    <td>{{ $helpers.formatCurrency(expense.net_amount) }}</td>
                </tr>
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="4" class="text-right"><strong>Grand Total:</strong></td>
                    <td>{{$helpers.formatCurrency(grandTotal)}}</td>
                </tr>
            </tfoot>
        </table>
    </div>
    <div v-else>
        <p>No expenses found.</p>
    </div>
</template>

<script>
export default {
    props: {
        expenses: {
            type: Array,
            required: true,
        },
        componentName: {
            type: String,
            default: 'expenses',
        },
    },
    data() {
        return {
            grandTotal: 0,
        };
    },
    mounted() {
        this.calculateGrandTotal();
    },
    methods: {
        calculateGrandTotal() {
            this.grandTotal = this.expenses.reduce((total, expense) => Number(total) + Number(expense.net_amount), 0);
            this.returnGrandTotal();
        },
        returnGrandTotal() {
            this.$emit('update-grand-total-'+this.componentName, this.grandTotal);
        },
    },
};
</script>