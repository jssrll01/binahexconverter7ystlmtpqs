import { Link } from 'react-router-dom';
import { Terminal } from 'lucide-react';
import Page from '../components/Page';
import { EmptyState } from '../components/StateViews';

export default function NotFound() {
  return (
    <Page cards={1}>
      <EmptyState icon={Terminal} title="404 - not found" text="This address does not exist. 01001110 01101111."
        action={<Link to="/" className="btn btn-primary">Back to home</Link>} />
    </Page>
  );
}
