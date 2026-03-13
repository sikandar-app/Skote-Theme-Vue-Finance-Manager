<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />

    <b-row class="align-items-center">
      <b-col md="12" class="mb-2 text-end" v-if="$hasPermission(['expense-types-all', 'expense-types-create'])">
        <b-button @click="addExpenseType" variant="primary">Add Expense Type</b-button>
      </b-col>
    </b-row>

    <b-card class="mb-4">
      <b-card-body>
        <b-table
          :items="expenseTypes"
          :fields="tableFields"
          :current-page="currentPage"
          :total-rows="totalExpenseTypes"
          responsive
        >
          <template #cell(actions)="row">
            <div class="text-end">
              <b-button v-if="$hasPermission(['expense-types-all', 'expense-types-edit'])" @click="editExpenseType(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-edit icon-edit"></i>
              </b-button>
              <b-button v-if="$hasPermission(['expense-types-all', 'expense-types-delete'])" @click="deleteExpenseType(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-trash icon-delete"></i>
              </b-button>
            </div>
          </template>
        </b-table>

        <b-pagination
          v-model="currentPage"
          :total-rows="totalExpenseTypes"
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
      <p>Are you sure you want to delete this expense type?</p>
    </b-modal>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BTable, BButton, BModal, BCard, BCardBody, BPagination, BRow, BCol } from 'bootstrap-vue-next';

export default {
  page: {
    title: "Expense Types",
    meta: [
      {
        name: "description",
        content: "Manage expense types in the system",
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
      title: "Expense Types",
      expenseTypes: [],
      totalExpenseTypes: 0,
      currentPage: 1,
      perPage: 10,
      showDeleteModal: false,
      expenseTypeToDelete: null,
    };
  },
  created() {
    this.fetchExpenseTypes();
  },
  computed: {
    tableFields() {
      return [
        { key: 'id', label: 'ID' },
        { key: 'label', label: 'Label' },
        { key: 'key', label: 'Key' },
        { key: 'quantity_disabled', label: 'Quantity Disabled' },
        { key: 'created_at', label: 'Created At' },
        { key: 'updated_at', label: 'Updated At' },
        { key: 'actions', label: 'Actions', sortable: false, thClass: 'text-end' },
      ];
    },
  },
  methods: {
    fetchExpenseTypes() {
      const params = new URLSearchParams();
      params.append('page', this.currentPage);
      params.append('per_page', this.perPage);

      this.$http.get(`/expense-types?${params.toString()}`)
        .then(response => {
          this.expenseTypes = response.data.data;
          this.totalExpenseTypes = response.data.total;
        });
    },
    addExpenseType() {
      this.$router.push({ name: 'AddExpenseType' });
    },
    editExpenseType(expenseTypeId) {
      this.$router.push({ name: 'EditExpenseType', params: { id: expenseTypeId } });
    },
    deleteExpenseType(expenseTypeId) {
      this.expenseTypeToDelete = expenseTypeId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/expense-types/${this.expenseTypeToDelete}`).then(() => {
        this.fetchExpenseTypes();
        this.showDeleteModal = false;
        this.expenseTypeToDelete = null;
      });
    }
  },
  watch: {
    currentPage() {
      this.fetchExpenseTypes();
    }
  }
};
</script>
