import { Redirect } from 'expo-router';
import { useAuth } from './context/auth';

export default function Index() {
  const { user, loading } = useAuth();

  // If still loading, show nothing (or a spinner)
  if (loading) return null;

  // If logged in, go to SUCCESS page
  if (user) {
    return <Redirect href="/success" />;
  }

  // If NOT logged in, go to LOGIN page
  return <Redirect href="/(auth)/login" />;
}