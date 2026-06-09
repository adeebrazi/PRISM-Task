'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useUser } from '@/firebase';

export function UserNav({ isMobile = false }: { isMobile?: boolean }) {
  const { user, signOut } = useUser();

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('');
  }

  if (!user) {
    return null;
  }
  
  const avatar = (
      <Avatar className={isMobile ? "h-8 w-8" : "h-9 w-9"}>
        <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
        <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
      </Avatar>
  );

  return (
    <DropdownMenu>
        <DropdownMenuTrigger asChild>
            {isMobile ? (
                 <div className="flex flex-col items-center justify-center gap-1 w-full h-full text-muted-foreground hover:text-foreground cursor-pointer">
                    {avatar}
                    <span className="text-xs font-medium">Profile</span>
                </div>
            ) : (
                <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0">
                    {avatar}
                </Button>
            )}
        </DropdownMenuTrigger>
         <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuItem onClick={signOut}>
                Log out
            </DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
  )
}
