import { TemplateGallery } from "~/components/TemplateGallery";
import PageHeader from "~/components/dashboard/PageHeader";
import CreateFormDialog from "~/components/dashboard/CreateFormDialog";
import { Button } from "~/components/ui/button";
import { Plus } from "lucide-react";

export default function TemplatesPage() {
  return (
    <>
      <PageHeader
        title="Templates"
        subtitle="Choose a starting point. Every question can be changed before you share."
        right={
          <CreateFormDialog
            trigger={
              <Button>
                <Plus />
                Blank form
              </Button>
            }
          />
        }
      />
      <TemplateGallery dashboard />
    </>
  );
}
