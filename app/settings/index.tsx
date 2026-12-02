import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ListItem } from '@/components/ui/ListItem';
import { AppText } from '@/components/ui/AppText';
import { signOut } from '@/features/auth/api';
import { useDeleteAccount } from '@/features/profile/hooks';
import { theme } from '@/constants/theme';
import { confirmAction, notify } from '@/lib/alert';

export default function SettingsScreen() {
  const deleteMut = useDeleteAccount();

  const handleSignOut = async () => {
    const sure = await confirmAction({
      title: 'Sign out',
      message: 'Are you sure you want to sign out?',
      confirmLabel: 'Sign out',
      destructive: true
    });
    if (sure) signOut();
  };

  // Two confirmations on purpose: this is irreversible, and the second one
  // spells out that it cannot be undone rather than repeating the question.
  const handleDeleteAccount = async () => {
    const first = await confirmAction({
      title: 'Delete account',
      message: 'This will permanently delete your account and all data. This cannot be undone.',
      confirmLabel: 'Delete',
      destructive: true
    });
    if (!first) return;

    const second = await confirmAction({
      title: 'Are you sure?',
      message: 'Please confirm one more time.',
      confirmLabel: 'Yes, delete forever',
      destructive: true
    });
    if (!second) return;

    try {
      await deleteMut.mutateAsync();
    } catch (e: any) {
      notify('Could not delete', e.message);
    }
  };

  return (
    <Screen scroll={false}>
      <ScrollView contentContainerStyle={{ gap: theme.spacing(1), paddingBottom: theme.spacing(4) }}>
        <ScreenHeader title="Settings" onBack={() => router.back()} />

        <SectionLabel label="Preferences" />
        <ListItem
          title="Notifications"
          subtitle="Session reminders and updates from your partner."
          icon="notifications"
          showChevron
          onPress={() => router.push('/settings/notifications')}
        />
        <ListItem
          title="Edit profile"
          subtitle="Name, photo, goals."
          icon="person-circle"
          showChevron
          onPress={() => router.push('/profile/edit')}
        />
        <ListItem
          title="Who else is here"
          subtitle="You appear in the list of active people. Turn that off here."
          icon="people"
          showChevron
          onPress={() => router.push('/find/who-else')}
        />

        <SectionLabel label="Legal" />
        <ListItem
          title="Privacy policy"
          icon="shield-checkmark"
          showChevron
          onPress={() => router.push('/legal/privacy')}
        />
        <ListItem
          title="Terms of service"
          icon="document-text"
          showChevron
          onPress={() => router.push('/legal/terms')}
        />
        <ListItem
          title="Health disclaimer"
          icon="medkit"
          showChevron
          onPress={() => router.push('/legal/health-disclaimer')}
        />

        <SectionLabel label="Account" />
        <ListItem title="Sign out" icon="log-out" onPress={handleSignOut} />
        <ListItem
          title="Delete account"
          subtitle="Permanently delete your account and data."
          icon="trash"
          onPress={handleDeleteAccount}
        />
      </ScrollView>
    </Screen>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <View style={{ marginTop: theme.spacing(2), marginBottom: theme.spacing(1) }}>
      <AppText variant="label" muted style={{ paddingLeft: theme.spacing(1) }}>{label}</AppText>
    </View>
  );
}
