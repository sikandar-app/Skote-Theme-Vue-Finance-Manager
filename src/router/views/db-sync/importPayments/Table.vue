<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />

    <b-row class="align-items-center">
      <b-col md="12" class="mb-2 text-end" v-if="$hasPermission(['import-payments-all', 'import-payments-create'])">
        <div class="button-group margin-top-zero">
          <a target="_blank" :href="$publicFilePath+'/files/dyo_payments_sample.csv'" class="btn text-primary">
            <i class="bx bx-download"></i>
            Download CSV
          </a>
          <b-button @click="addImportPayment" variant="primary">Click To Upload CSV</b-button>
        </div>
      </b-col>
    </b-row>

    <b-card class="mb-4">
      <b-card-body>
        <b-table
          :items="importPayments"
          :fields="tableFields"
          :current-page="currentPage"
          :total-rows="totalImportPayments"
          responsive
        >
          <template #cell(file_name)="row">
            <a :href="path+row.item.hashed_file_name" target="_blank" :title="`Download ${row.item.file_name}`">
              {{ row.item.file_name }}
            </a>
          </template>
          <template #cell(hashed_file_name)="row">
            <span class="copy-btn"
              @click="$helpers.copyTextName(row.item.hashed_file_name)" 
              :title="`Click to copy ${row.item.hashed_file_name}`">
              {{ row.item.hashed_file_name }} <i class="fa fa-copy"></i>
            </span>
          </template>
          <template #cell(status)="row">
            <b-badge :variant="$helpers.getStatusVariant(row.item.status)" class="text-capitalize custom-badge">
              {{ row.item.status }}
            </b-badge>
          </template>
          <template #cell(actions)="row">
            <div class="text-end">
              <b-button v-if="row.item.status == 'pending' && $hasPermission(['import-payments-all', 'import-payments-start'])" @click="executeImport(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-play" style="color: green;"></i>
              </b-button>
              <b-button v-if="row.item.status == 'pending' && $hasPermission(['import-payments-all', 'import-payments-delete'])" @click="deleteImportPayment(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-trash icon-delete"></i>
              </b-button>
            </div>
          </template>
        </b-table>

        <b-pagination
          v-model="currentPage"
          :total-rows="totalImportPayments"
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
      <p>Are you sure you want to delete this import payment?</p>
    </b-modal>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BTable, BButton, BModal, BCard, BCardBody, BPagination, BRow, BCol } from 'bootstrap-vue-next';
import { layoutComputed, layoutMethods } from "@/state/helpers";

export default {
  page: {
    title: "Import Payments",
    meta: [
      {
        name: "description",
        content: "Manage import payments in the system",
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
      title: "Import Payments",
      importPayments: [],
      totalImportPayments: 0,
      currentPage: 1,
      perPage: 10,
      showDeleteModal: false,
      importPaymentToDelete: null,
      path:this.$filePath+"uploads/imports/"
    };
  },
  created() {
    this.fetchImportPayments();
  },
  computed: {
    ...layoutComputed,
    loader: {
      get() {
        return this.$store ? this.$store.state.layout.loader : {} || {};
      },
      set(value) {
        return this.changeLoaderValue({
          loader: value,
        });
      },
    },
    tableFields() {
      return [
        { key: 'id', label: '#' },
        { key: 'file_name', label: 'File Name' },
        { key: 'hashed_file_name', label: 'System Generated File Name' },
        { key: 'status', label: 'Status' },
        { key: 'imported_at', label: 'Imported At' },
        { key: 'uploaded_at', label: 'Uploaded At' },
        { key: 'import_count', label: 'Import Count' },
        { key: 'actions', label: 'Actions', sortable: false, thClass: 'text-center' },
      ];
    },
  },
  methods: {
    ...layoutMethods,
    fetchImportPayments() {
      const params = new URLSearchParams();
      params.append('page', this.currentPage);
      params.append('per_page', this.perPage);

      this.$http.get(`/import-payments?${params.toString()}`)
        .then(response => {
          this.importPayments = response.data.data;          
          this.totalImportPayments = response.data.meta.total;
          this.perPage = response.data.meta.per_page;
        });
    },
    addImportPayment() {
      this.$router.push({ name: 'AddImportPayment' });
    },
    executeImport(id) {
      this.loader = { export: true };
      this.$http.get(`/import-payments/start/${id}`).then(() => {
        this.fetchImportPayments();
      })
      .finally(() => {
        this.loader = { export: false };
      });
    },
    deleteImportPayment(importPaymentId) {
      this.importPaymentToDelete = importPaymentId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/import-payments/${this.importPaymentToDelete}`).then(() => {
        this.fetchImportPayments();
        this.showDeleteModal = false;
        this.importPaymentToDelete = null;
      });
    }
  },
  watch: {
    currentPage() {
      this.fetchImportPayments();
    }
  }
};
</script>
