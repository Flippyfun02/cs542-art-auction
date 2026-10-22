import {AppShell, Burger, Group, NavLink, Title} from "@mantine/core";
import {useDisclosure} from "@mantine/hooks";
import type {ReactNode} from "react";

type AppShellLayoutProps = {
    pathname: string;
    onNavigate: (path: string) => void;
    children: ReactNode;
};

const NAV_ITEMS = [
    {label: "Gallery", path: "/"},
    {label: "Listings", path: "/listings"},
    {label: "For You", path: "/for-you"},
];

export default function AppShellLayout({pathname, onNavigate, children}: AppShellLayoutProps) {
    const [opened, {toggle, close}] = useDisclosure();

    function isActive(path: string) {
        if (path === "/") return pathname === "/" || pathname.startsWith("/artwork/");
        return pathname.startsWith(path);
    }

    return (
        <AppShell
            header={{height: 60}}
            navbar={{width: 240, breakpoint: "sm", collapsed: {mobile: !opened}}}
            padding="md"
        >
            <AppShell.Header>
                <Group h="100%" px="md">
                    <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Toggle navigation" />
                    <Title order={3}>The Art Auction</Title>
                </Group>
            </AppShell.Header>

            <AppShell.Navbar p="md">
                {NAV_ITEMS.map(item => (
                    <NavLink
                        key={item.path}
                        label={item.label}
                        active={isActive(item.path)}
                        onClick={() => {
                            onNavigate(item.path);
                            close();
                        }}
                    />
                ))}
            </AppShell.Navbar>

            <AppShell.Main>{children}</AppShell.Main>
        </AppShell>
    );
}