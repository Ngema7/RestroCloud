import AuthShell from './AuthShell';
export default function LoginPage() {
  return <AuthShell title="Log in to RestroCloud" subtitle="Restaurant owners and staff sign in here." switchText="New to RestroCloud?" switchTo="/signup" switchLabel="Get started" />;
}
