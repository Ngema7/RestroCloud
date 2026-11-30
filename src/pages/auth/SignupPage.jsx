import AuthShell from './AuthShell';
export default function SignupPage() {
  return <AuthShell title="Start with RestroCloud" subtitle="Create your restaurant workspace." switchText="Already have an account?" switchTo="/login" switchLabel="Log in" />;
}
