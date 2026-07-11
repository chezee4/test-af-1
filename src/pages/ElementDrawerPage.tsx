import PageLayout from 'layouts/PageLayout';
import { ElementDrawer } from 'features/element-drawer';

export default function ElementDrawerPage() {
  return (
    <PageLayout
      title="Element Drawer"
      subtitle="Describe form elements as strings and arrange them on an unbounded, interactive grid."
    >
      <ElementDrawer />
    </PageLayout>
  );
}
