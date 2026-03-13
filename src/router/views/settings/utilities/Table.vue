<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    
    <b-row class="align-items-center">
      <b-col md="12" class="mb-2 text-end" v-if="$hasPermission(['utilities-all', 'utilities-create'])">
        <b-button @click="addUtility" variant="primary">Add Utility</b-button>
      </b-col>
    </b-row>
    
    <b-card class="mb-4">
      <b-card-body>
        <b-table
          :items="utilities"
          :fields="tableFields"
          :current-page="currentPage"
          :total-rows="totalUtilities"
          responsive
        >
          <template #cell(actions)="row">
            <div class="text-end">
              <b-button v-if="$hasPermission(['utilities-all', 'utilities-edit'])" @click="editUtility(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-edit icon-edit"></i>
              </b-button>
              <b-button v-if="$hasPermission(['utilities-all', 'utilities-delete'])" @click="deleteUtility(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-trash icon-delete"></i>
              </b-button>
            </div>
          </template>
        </b-table>

        <b-pagination
          v-model="currentPage"
          :total-rows="totalUtilities"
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
      <p>Are you sure you want to delete this utility?</p>
    </b-modal>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BTable, BButton, BModal, BCard, BCardBody, BPagination, BRow, BCol } from 'bootstrap-vue-next';

export default {
  page: {
    title: "Utilities",
    meta: [
      {
        name: "description",
        content: "Manage utilities in the system",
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
      title: "Utilities",
      utilities: [],
      totalUtilities: 0,
      currentPage: 1,
      perPage: 10,
      showDeleteModal: false,
      utilityToDelete: null,
    };
  },
  created() {
    this.fetchUtilities();
  },
  computed: {
    tableFields() {
      return [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'active', label: 'Active Status' },
        { key: 'created_at', label: 'Created At' },
        { key: 'updated_at', label: 'Updated At' },
        { key: 'actions', label: 'Actions', sortable: false, thClass: 'text-end' },
      ];
    },
  },
  methods: {
    fetchUtilities() {
      const params = new URLSearchParams();
      params.append('page', this.currentPage);
      params.append('per_page', this.perPage);
      params.append('active', 0);

      this.$http.get(`/utilities?${params.toString()}`)
        .then(response => {
          this.utilities = response.data.data;
          this.totalUtilities = response.data.total;
        });
    },
    addUtility() {
      this.$router.push({ name: 'AddUtility' });
    },
    editUtility(utilityId) {
      this.$router.push({ name: 'EditUtility', params: { id: utilityId } });
    },
    deleteUtility(utilityId) {
      this.utilityToDelete = utilityId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/utilities/${this.utilityToDelete}`).then(() => {
        this.fetchUtilities();
        this.showDeleteModal = false;
        this.utilityToDelete = null;
      });
    }
  },
  watch: {
    currentPage() {
      this.fetchUtilities();
    }
  }
};
</script>
