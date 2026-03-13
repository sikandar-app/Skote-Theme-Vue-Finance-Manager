<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    
    <b-row class="align-items-center">
      <b-col md="12" class="mb-2 text-end" v-if="$hasPermission(['order-statuses-all', 'order-statuses-create'])">
        <b-button @click="addStatus" variant="primary">Add Order Status</b-button>
      </b-col>
    </b-row>
    
    <b-card class="mb-4">
      <b-card-body>
        <b-table
          :items="statuses"
          :fields="tableFields"
          :current-page="currentPage"
          :total-rows="totalStatuses"
          responsive
        >
          <template #cell(actions)="row">
            <div class="text-end">
              <b-button v-if="$hasPermission(['order-statuses-all', 'order-statuses-edit'])" @click="editStatus(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-edit icon-edit"></i>
              </b-button>
              <b-button v-if="$hasPermission(['order-statuses-all', 'order-statuses-delete'])" @click="deleteStatus(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-trash icon-delete"></i>
              </b-button>
            </div>
          </template>
        </b-table>

        <b-pagination
          v-model="currentPage"
          :total-rows="totalStatuses"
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
      <p>Are you sure you want to delete this order status?</p>
    </b-modal>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BTable, BButton, BModal, BCard, BCardBody, BPagination, BRow, BCol } from 'bootstrap-vue-next';

export default {
  page: {
    title: "Order Statuses",
    meta: [
      {
        name: "description",
        content: "Manage statuses in the system",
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
      title: "Order Statuses",
      statuses: [],
      totalStatuses: 0,
      currentPage: 1,
      perPage: 10,
      showDeleteModal: false,
      statusToDelete: null,
    };
  },
  created() {
    this.fetchStatuses();
  },
  computed: {
    tableFields() {
      return [
        { key: 'id', label: 'ID' },
        { key: 'key', label: 'Key' },
        { key: 'name', label: 'Name' },
        { key: 'created_at', label: 'Created At' },
        { key: 'updated_at', label: 'Updated At' },
        { key: 'actions', label: 'Actions', sortable: false, thClass: 'text-end' },
      ];
    },
  },
  methods: {
    fetchStatuses() {
      const params = new URLSearchParams();
      params.append('page', this.currentPage);
      params.append('per_page', this.perPage);

      this.$http.get(`/order-statuses?${params.toString()}`)
        .then(response => {
          this.statuses = response.data.data;
          this.totalStatuses = response.data.total;
        });
    },
    addStatus() {
      this.$router.push({ name: 'AddOrderStatus' });
    },
    editStatus(statusId) {
      this.$router.push({ name: 'EditOrderStatus', params: { id: statusId } });
    },
    deleteStatus(statusId) {
      this.statusToDelete = statusId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/order-statuses/${this.statusToDelete}`).then(() => {
        this.fetchStatuses();
        this.showDeleteModal = false;
        this.statusToDelete = null;
      });
    }
  },
  watch: {
    currentPage() {
      this.fetchStatuses();
    }
  }
};
</script>
