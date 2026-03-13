<template>
  <Layout>
    <PageHeader :title="title" :items="items" />
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-body">
            <b-form @submit.prevent="importFile">
              <p class="card-title-desc">
                Use the area below to drag and drop an Excel file or click to select one for import.
              </p>
              <!-- Dropzone Component -->
              <DropZone @drop.prevent="onDrop" @change="onFileSelect" />
              <span class="file-info">File: {{ dropzoneFile?.name || 'No file selected' }}</span>
              <!-- Submit Button -->
              <div class="text-center mt-4">
                <div class="button-group">
                  <button 
                    type="submit"
                    class="btn btn-primary" 
                    :disabled="!dropzoneFile" 
                  >
                    Upload File
                  </button>
                  <b-button @click="cancel" variant="secondary">Cancel</b-button>
                </div>
              </div>
            </b-form>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import DropZone from "@/components/widgets/dropZone";

export default {
  components: { DropZone, Layout, PageHeader },

  data() {
    return {
      title: "Import expenses File",
      items: [
        { text: "Import Expenses", href: "/db-sync/import-expenses" },
        { text: "Import File", active: true },
      ],
      dropzoneFile: null, // Holds the selected file
    };
  },
  computed: {
    type() {
      return this.$route.params.type;
    }
  },
  methods: {
    onDrop(event) {
      this.dropzoneFile = event.dataTransfer.files[0];
    },
    cancel() {
      this.$router.push({ name: 'ImportExpensesOrderFulfillment' });
    },
    onFileSelect() {
      const inputFile = document.querySelector(".dropzoneFile");
      this.dropzoneFile = inputFile.files[0];
    },

    async importFile() {
      if (!this.dropzoneFile) {
        alert("Please select a file to import.");
        return;
      }

      const formData = new FormData();
      formData.append("type", this.type);
      formData.append("file", this.dropzoneFile);

      try {
        const response = await this.$http.post("/import-expenses", formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        if (response.status == 201) {
          this.$router.push({ name: 'ImportExpensesOrderFulfillment' });
        }
      } catch (error) {
        console.error("Error during file import:", error);
      }
    },
  },
};
</script>

<style>
.file-info {
  display: block;
  margin-top: 10px;
  font-size: 14px;
  color: #6c757d;
}
</style>
