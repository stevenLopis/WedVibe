import ProfileWizardForm from '../components/ProfileWizardForm';

export default function ProfileSetup() {
  return (
    <div className="min-h-screen bg-ivory-warm px-4 py-10 sm:px-6 lg:px-8">
      <ProfileWizardForm mode="setup" />
    </div>
  );
}
