<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    <b-card class="mb-4">
      <b-card-body>
        <b-form @submit.prevent="processTransfer">
          <b-row>
            <b-col md="4">
              <b-form-group label="Total Pay Amount" label-for="pay_amount">
                <b-form-input
                  v-model="pay_amount"
                  :disabled="isDisabledPayAmount"
                  type="number"
                  min="0"
                  placeholder="Enter paid amount"
                  @input="debouncedDistributePaidAmount"
                />
              </b-form-group>
            </b-col>
            <b-col md="4">
              <b-form-group label="Pending Amount" label-for="pending_amount">
                <b-form-input
                  v-model="pending_amount"
                  type="number"
                  min="0"
                  placeholder="Pending amount"
                  readonly
                />
              </b-form-group>
            </b-col>
            <b-col md="2">
              <b-form-group label="Current Balance" label-for="balance">
                <b-form-input
                  v-model="balance"
                  type="number"
                  min="0"
                  placeholder="Current Balance"
                  readonly
                />
              </b-form-group>
            </b-col>
            <b-col md="2">
              <b-form-group label="Remaining Balance" label-for="balance">
                <b-form-input
                  v-model="remainingAmount"
                  type="number"
                  min="0"
                  placeholder="Remaining Balance"
                  readonly
                />
              </b-form-group>
            </b-col>
          </b-row>
          <b-row>
            <b-col md="12">
              <b-form-input
                v-model="searchQuery"
                placeholder="Search pending bills..."
                type="text"
                class="mb-2 custom-input"
                @input="onSearchInput"
              />
            </b-col>
          </b-row>
          <b-table
            :items="filteredBills"
            :fields="tableFields"
            :current-page="currentPage"
            :per-page="perPage"
            :total-rows="totalBills"
            :responsive="true"
            @row-selected="onRowSelected"
          >
            <template #cell(total_amount)="row">
              {{ $helpers.formatCurrency(row.item.total_amount) }}
            </template>
            <template #cell(select)="row">
              <b-form-checkbox
                v-model="selectedBills"
                :value="row.item.id"
              ></b-form-checkbox>
            </template>
            <template #cell(paid_amount)="row">
              <b-form-input
                v-model="row.item.paid_amount"
                :disabled="true"
                type="number"
                min="0"
                placeholder="Enter paid amount"
              />
            </template>
            <template #cell(status)="row">
              <b-badge 
                :variant="$helpers.getStatusVariant(row.item.status)" 
                class="text-capitalize custom-badge"  
              >
                {{ row.item.status }}
              </b-badge>
            </template>
          </b-table>

          <div class="mt-3">
            <p>Total Transfer Amount: {{ $helpers.formatCurrency(totalSelectedBillsAmount) }}</p>
            <div class="button-group">
              <b-button type="submit" variant="primary">Process Transfer</b-button>
              <b-button @click="cancel" variant="secondary">Cancel</b-button>
            </div>
          </div>
        </b-form>
      </b-card-body>
    </b-card>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BTable, BButton, BCard, BCardBody, BFormInput } from 'bootstrap-vue-next';

export default {
  components: {
    Layout,
    PageHeader,
    BTable,
    BButton,
    BCard,
    BCardBody,
    BFormInput,
  },
  data() {
    return {
      title: "Add Transfer",
      bills: [], // Populate with pending bills
      totalBills: 0,
      currentPage: 1,
      perPage: 10,
      searchQuery: '',
      selectedBills: [], // Selected bills for transfer
      pay_amount: 0,
      pending_amount: 0,
      balance: 0,  // New balance field
      currentBalance: 0,
      isDisabledPayAmount:true,
      debounceTimer: null, // Store the timer reference
      remainingAmount: 0
    };
  },
  watch: {
    totalSelectedBillsAmount(val) {
      this.distributePaidAmount();
      if (val > 0) {
        this.isDisabledPayAmount = false
      } else {
        this.fetchBalance();
        this.isDisabledPayAmount = true;
      }
    },
    pay_amount(val){
      if(val == 0) this.fetchBalance();
    }
  },
  computed: {
    filteredBills() {
      return this.bills.filter(bill => bill.name.toLowerCase().includes(this.searchQuery.toLowerCase()));
    },
    tableFields() {
      return [
        { key: 'select', label: 'Select', sortable: false },
        { key: 'date', label: 'Bill Date' },
        { key: 'name', label: 'Name' },
        { key: 'total_amount', label: 'Total Amount' },
        { key: 'paid_amount', label: 'Paid Amount' },
        { key: 'status', label: 'Status' },
      ];
    },
    totalSelectedBillsAmount() {
      if (!this.selectedBills.length || !this.bills.length) return 0;

      return this.selectedBills.reduce((total, billId) => {
        const bill = this.bills.find(bill => bill.id === billId);
        return total + (bill?.total_amount ? parseFloat(bill.total_amount) : 0);
      }, 0);
    },
    payAmount(){
      let amount = parseFloat(this.pay_amount);
      if (this.balance > 0) {
        amount += parseFloat(this.balance);
      }
      return amount;
    }
  },
  methods: {
    debouncedDistributePaidAmount() {
      // Clear previous timer if user is still typing
      clearTimeout(this.debounceTimer);

      // Set a new timer to wait before executing
      this.debounceTimer = setTimeout(() => {
        this.distributePaidAmount();
      }, 500); // Adjust delay (500ms = 0.5s)
    },
    distributePaidAmount() {
      let remainingAmount = this.payAmount ? parseFloat(this.payAmount) : 0;
      // Sort selected bills by the amount due (smallest first)
      const sortedSelectedBills = this.selectedBills
        .map(billId => this.bills.find(bill => bill.id === billId))
        .filter(bill => bill) // Remove any null bills
        .sort((a, b) => parseFloat(a.total_amount) - parseFloat(b.total_amount));

      // Distribute remainingAmount across selected bills
      sortedSelectedBills.forEach(bill => {
        const totalAmount = parseFloat(bill.total_amount);
        const alreadyPaid = parseFloat(bill.paid_amount || 0);
        const remainingBillAmount = totalAmount - alreadyPaid;
        if (remainingAmount > 0) {
          const paymentForBill = Math.min(remainingBillAmount, remainingAmount);
          bill.paid_amount = parseFloat(paymentForBill) + alreadyPaid;
          remainingAmount -= paymentForBill;
        }
      });

      // Any leftover amount goes to balance
      this.remainingAmount = remainingAmount > 0 ? remainingAmount : 0;

      // Update pending amount
      this.updatePendingAmount();
    },
    updatePendingAmount() {
      let totalSelectedBillsAmount = 0;
      let totalPaidAmount = 0;
        // Loop through selected bills to calculate the total amount and total paid
        this.selectedBills.forEach(billId => {
          const bill = this.bills.find(bill => bill.id === billId);
          if (bill) {
            totalSelectedBillsAmount += parseFloat(bill.total_amount || 0);
            totalPaidAmount += parseFloat(bill.paid_amount || 0);
          }
        });
        // Update pending amount to the difference between the selected bills' total and paid amount
        this.pending_amount = Math.max(0, totalSelectedBillsAmount - totalPaidAmount);
    },

    processTransfer() {
      const transferData = {
        total_amount: this.totalSelectedBillsAmount,
        bills: this.selectedBills.map(billId => {
          const bill = this.bills.find(bill => bill.id === billId);
          return {
            id: bill.id,
            paid_amount: bill.paid_amount,
            total_amount: bill.total_amount,
          };
        }),
        paid_amount: this.payAmount,
        pending_amount: this.pending_amount,
        remaining_balance: this.remainingAmount,
      };

      this.$http.post('/transfers', transferData)
        .then(() => {
          // Deduct balance when a new transfer is made
          this.currentBalance -= this.payAmount;
          this.$router.push({ name: 'Transfers' });
        })
        .catch(error => {
          console.error(error);
        });
    },

    fetchBalance() {
      this.$http.get('/balances')
        .then(response => {
          this.currentBalance = response.data.balance;
          this.balance = this.currentBalance;
        })
        .catch(error => {
          console.error("Error fetching balance:", error);
        });
    },
    fetchBills() {
      this.$http.get('/bills/pending', {
        params: {
          page: this.currentPage,
          per_page: this.perPage,
          search: this.searchQuery,
        }
      })
      .then(response => {
        this.bills = response.data.data;
        this.totalBills = response.data.total;
      })
      .catch(error => {
        console.error(error);
      });
    },
    onSearchInput() {
      this.currentPage = 1;
      this.fetchBills();
    },
    onRowSelected(selectedIds) {
      this.selectedBills = selectedIds;
      this.updatePendingAmount();
    },
    cancel() {
      this.$router.push({ name: 'Transfers' });
    },
  },
  created() {
    this.fetchBills();
    this.fetchBalance();
  },
};
</script>
