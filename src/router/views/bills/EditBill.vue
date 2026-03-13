<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: 'Bills', href: '/bills' }, { text: title, active: true }]" />
    <b-card class="mb-4">
      <b-card-body>
        <b-row>
          <b-col md="8">
            <h4>Bill Details</h4>
            <p><strong>Bill Date Created:</strong> {{ billDate }}</p>
            <p><strong>Bill Date Updated:</strong> {{ billUpdated }}</p>
            <p><strong>Total Amount:</strong> {{ totalAmount }}</p>
          </b-col>
        </b-row>
        <b-row>
          <b-col md="12">
            <h5>Selected Expenses</h5>
            <b-table
              :items="billExpenses"
              :fields="tableFields"
              :current-page="currentPage"
              :total-rows="totalExpenses"
              :responsive="true"
            />
          </b-col>
        </b-row>
      </b-card-body>
    </b-card>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import appConfig from "@/app.config";
import PageHeader from "@/components/page-header";
import { BTable, BCard, BCardBody } from 'bootstrap-vue-next';

export default {
  page: {
      title: "Edit Bill",
      meta: [
      {
          name: "description",
          content: appConfig.description,
      },
      ],
  },
  components: {
    Layout,
    PageHeader,
    BTable,
    BCard,
    BCardBody,
  },
  data() {
    return {
      title: "Edit Bill",
      billDate: '',
      billUpdated:'',
      billExpenses: [],
      totalAmount: 0,
      outstandingBalance: 0,
      currentPage: 1,
      perPage: 10,
      totalExpenses: 0,
      billId: this.$route.params.id,
    };
  },
  computed: {
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'expense_date', label: 'Expense Date', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'expense_type', label: 'Expense Type', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'employee_id', label: 'Employee ID', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'product_id', label: 'Product ID', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'net_amount', label: 'Amount', tdClass: 'text-start', thClass: 'text-start'},
      ];
    },
  },
  methods: {
    fetchBillDetails() {
      this.$http.get(`/bills/${this.billId}`)
        .then(response => {
          const data = response.data;
          this.billDate = data?.bill?.date;
          this.billUpdated = data?.bill?.updated_at;
          this.totalAmount = data?.bill?.total_amount;
          this.billExpenses = data.expenses;
          this.totalExpenses = this.billExpenses.length;
        })
        .catch(error => {
          console.error(error);
        });
    },
    updateBill() {
      this.$http.put(`/bills/${this.billId}`, this.form)
        .then(() => {
            this.$router.push('/bills');
        })
        .catch(error => {
            if (error.response && error.response.data) {
                this.errors = error.response.data.errors;
            }
        });
    },
    cancel() {
      this.$router.push({ name: 'Bills' });
    },
  },
  created() {
    this.fetchBillDetails();
  },
};
</script>
