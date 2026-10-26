import { ActionIcon, AppShell, Avatar, Box, Burger, Button, Divider, Group, NavLink, Text, Title} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconLogout, IconLogin } from "@tabler/icons-react";
import type { ReactNode } from "react";

export type UserProfile = {
    user_id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
};

type AppShellLayoutProps = {
    pathname: string;
    onNavigate: (path: string) => void;
    user: UserProfile | null;
    onLoginClick?: () => void;
    onLogout: () => void;
    children: ReactNode;
};

const NAV_ITEMS = [
    { label: "Collection", path: "/" },
    { label: "Listings", path: "/listings" },
    { label: "For You", path: "/for-you" },
];

export default function AppShellLayout({
    pathname,
    onNavigate,
    user,
    onLoginClick,
    onLogout,
    children,
}: AppShellLayoutProps) {
    const [opened, { toggle, close }] = useDisclosure();

    function isActive(path: string) {
        if (path === "/") {
            return pathname === "/" || pathname.startsWith("/artwork/");
        }

        return pathname.startsWith(path);
    }

    const initials = user
        ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
        : "";

    return (
        <AppShell
            header={{ height: 72 }}
            navbar={{
                width: 260,
                breakpoint: "sm",
                collapsed: { desktop: true, mobile: !opened },
            }}
            padding="md"
        >
            <AppShell.Header>
                <Group
                    h="100%"
                    px="lg"
                    wrap="nowrap"
                    justify="space-between"
                >
                    <Group wrap="nowrap" gap="xl">
                        <Burger
                            opened={opened}
                            onClick={toggle}
                            hiddenFrom="sm"
                            size="md"
                            aria-label="Toggle navigation"
                        />

                        <Title
                            order={2}
                            style={{ cursor: "pointer" }}
                            onClick={() => onNavigate("/")}
                        >
                            The Art Institute of Chicago
                        </Title>

                        <Group gap="xs" visibleFrom="sm">
                            {NAV_ITEMS.map((item) => (
                                <Button
                                    key={item.path}
                                    size="md"
                                    variant={
                                        isActive(item.path)
                                            ? "light"
                                            : "subtle"
                                    }
                                    aria-current={
                                        isActive(item.path)
                                            ? "page"
                                            : undefined
                                    }
                                    onClick={() => onNavigate(item.path)}
                                >
                                    {item.label}
                                </Button>
                            ))}
                        </Group>
                    </Group>

                    {user ? (
                        <Group wrap="nowrap" gap="xl">
                            <Button
                                variant="subtle"
                                color="gray"
                                h="auto"
                                p="xs"
                                onClick={() =>
                                    onNavigate("/buyer/profile")
                                }
                                aria-label="Open buyer profile"
                                aria-current={
                                    pathname === "/buyer/profile"
                                        ? "page"
                                        : undefined
                                }
                            >
                                <Group wrap="nowrap" gap="sm">
                                    <Avatar
                                        size={46}
                                        color="oxblood"
                                        radius="xl"
                                        aria-label={`${user.firstName} ${user.lastName}`}
                                    >
                                        {initials}
                                    </Avatar>

                                    <Box visibleFrom="sm">
                                        <Text
                                            size="md"
                                            fw={600}
                                            lh={1.2}
                                        >
                                            {user.firstName} {user.lastName}
                                        </Text>

                                        <Text
                                            size="sm"
                                            c="dimmed"
                                            lh={1.2}
                                        >
                                            {user.role}
                                        </Text>
                                    </Box>
                                </Group>
                            </Button>

                            <Divider
                                orientation="vertical"
                                my="sm"
                                visibleFrom="sm"
                            />

                            <Button
                                variant="default"
                                size="md"
                                visibleFrom="sm"
                                leftSection={<IconLogout size={18} />}
                                onClick={onLogout}
                            >
                                Log out
                            </Button>

                            <ActionIcon
                                variant="default"
                                size="lg"
                                hiddenFrom="sm"
                                onClick={onLogout}
                                aria-label="Log out"
                            >
                                <IconLogout size={20} />
                            </ActionIcon>
                        </Group>
                    ) : (
                        <Button
                            variant="filled"
                            size="md"
                            leftSection={<IconLogin size={18} />}
                            onClick={onLoginClick}
                        >
                            Sign In
                        </Button>
                    )}
                </Group>
            </AppShell.Header>

            <AppShell.Navbar p="md">
                {user && (
                    <NavLink
                        label="Buyer profile"
                        active={pathname === "/buyer/profile"}
                        onClick={() => {
                            onNavigate("/buyer/profile");
                            close();
                        }}
                    />
                )}

                {NAV_ITEMS.map((item) => (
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

                {!user && (
                    <NavLink
                        label="Sign In"
                        onClick={() => {
                            onLoginClick?.();
                            close();
                        }}
                    />
                )}

                {user && (
                    <NavLink
                        label="Log out"
                        leftSection={<IconLogout size={18} />}
                        onClick={() => {
                            onLogout();
                            close();
                        }}
                    />
                )}
            </AppShell.Navbar>

            <AppShell.Main>{children}</AppShell.Main>
        </AppShell>
    );
}
