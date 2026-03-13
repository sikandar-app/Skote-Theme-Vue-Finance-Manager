<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    
    <b-row class="align-items-center">
      <b-col md="12" class="mb-2 text-end" v-if="$hasPermission(['payment-types-all', 'payment-types-create'])">
        <b-button @click="addSourceType" variant="primary">Add Source Type</b-button>
      </b-col>
    </b-row>
    
    <b-card class="mb-4">
      <b-card-body>
        <b-table
          :items="paymentTypes"
          :fields="tableFields"
          :current-page="currentPage"
          :total-rows="totalPaymentTypes"
          responsive
        >
          <template #cell(actions)="row">
            <div class="text-end">
              <b-button v-if="$hasPermission(['payment-types-all', 'payment-types-edit'])" @click="editSourceType(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-edit icon-edit"></i>
              </b-button>
              <b-button v-if="$hasPermission(['payment-types-all', 'payment-types-delete'])" @click="deleteSourceType(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-trash icon-delete"></i>
              </b-button>
            </div>
          </template>
        </b-table>

        <b-pagination
          v-model="currentPage"
          :total-rows="totalPaymentTypes"
          :per-page="perPage"
          class="mt-2 justify-content-end"
          size="sm"
        />
      </b-card-body>
    </b-card>

    <b-modal
      v-model="showDeleteModal"
      title="Confirm Delete"
      ok-title="Delete"
      @ok="confirmDelete"
    >
      <p>Are you sure you want to delete this payment type?</p>
    </b-modal>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BTable, BButton, BModal, BCard, BCardBody, BPagination, BRow, BCol } from 'bootstrap-vue-next';

export default {
  page: {
    title: "Payment Types",
    meta: [
      {
        name: "description",
        content: "Manage payment types in the system",
      },
    ],
  },
  components: {
    Layout,
    PageHeader,
    BTable,
    BButton,
    BModal,
    BCard,
    BCardBody,
    BPagination,
    BRow,
    BCol
  },
  data() {
    return {
      title: "Payment Types",
      paymentTypes: [],
      totalPaymentTypes: 0,
      currentPage: 1,
      perPage: 10,
      showDeleteModal: false,
      sourceTypeToDelete: null,
    };
  },
  created() {
    this.fetchPaymentTypes();
  },
  computed: {
    tableFields() {
      return [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'status', label: 'Status' },
        { key: 'actions', label: 'Actions', sortable: false, thClass: 'text-end' },
      ];
    },
  },
  methods: {
    fetchPaymentTypes() {
      const params = new URLSearchParams();
      params.append('page', this.currentPage);
      params.append('per_page', this.perPage);

      this.$http.get(`/payment-types?${params.toString()}`)
        .then(response => {
          this.paymentTypes = response.data.data;
          this.totalPaymentTypes = response.data.total;
        });
    },
    addSourceType() {
      this.$router.push({ name: 'AddPaymentTypes' });
    },
    editSourceType(paymentTypeId) {
      this.$router.push({ name: 'EditPaymentType', params: { id: paymentTypeId } });
    },
    deleteSourceType(paymentTypeId) {
      this.sourceTypeToDelete = paymentTypeId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/payment-types/${this.sourceTypeToDelete}`).then(() => {
        this.fetchPaymentTypes();
        this.showDeleteModal = false;
        this.sourceTypeToDelete = null;
      });
    }
  },
  watch: {
    currentPage() {
      this.fetchPaymentTypes();
    }
  }
};
</script>
