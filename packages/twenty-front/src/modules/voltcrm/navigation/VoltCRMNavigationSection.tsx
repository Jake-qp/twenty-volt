import { NavigationDrawerItem } from '@/ui/navigation/navigation-drawer/components/NavigationDrawerItem';
import { NavigationDrawerSection } from '@/ui/navigation/navigation-drawer/components/NavigationDrawerSection';
import { NavigationDrawerSectionTitle } from '@/ui/navigation/navigation-drawer/components/NavigationDrawerSectionTitle';
import { useLocation } from 'react-router-dom';
import {
  IconHome,
  IconPhoto,
  IconFolder,
  IconListCheck,
} from 'twenty-ui/display';

export const VoltCRMNavigationSection = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <NavigationDrawerSection>
      <NavigationDrawerSectionTitle label="VoltCRM" />
      <NavigationDrawerItem
        label="Dashboard"
        Icon={IconHome}
        to="/voltcrm"
        active={currentPath === '/voltcrm'}
      />
      <NavigationDrawerItem
        label="Assets"
        Icon={IconPhoto}
        to="/objects/voltcrmAssets"
        active={currentPath.includes('/objects/voltcrmAssets')}
      />
      <NavigationDrawerItem
        label="Proof Packs"
        Icon={IconFolder}
        to="/objects/voltcrmProofPacks"
        active={currentPath.includes('/objects/voltcrmProofPacks')}
      />
      <NavigationDrawerItem
        label="VA Queue"
        Icon={IconListCheck}
        to="/voltcrm/va-queue"
        active={currentPath === '/voltcrm/va-queue'}
      />
    </NavigationDrawerSection>
  );
};
