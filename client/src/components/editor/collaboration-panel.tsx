import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { UserPlus, Crown, Settings, MoreHorizontal, Share2, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CollaborationPanel() {
  const [inviteEmail, setInviteEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  
  const shareUrl = window.location.href;

  // Mock team data
  const teamMembers = [
    {
      id: "1",
      name: "Sarah Johnson",
      email: "sarah@example.com",
      role: "owner",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b6b12bcc?w=40&h=40&fit=crop&crop=face",
      isOnline: true,
      lastSeen: "Now"
    },
    {
      id: "2",
      name: "Mike Chen",
      email: "mike@example.com",
      role: "admin",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
      isOnline: true,
      lastSeen: "2m ago"
    },
    {
      id: "3",
      name: "Alex Rivera",
      email: "alex@example.com",
      role: "member",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face",
      isOnline: false,
      lastSeen: "1h ago"
    }
  ];

  const handleInviteMember = () => {
    if (inviteEmail.trim()) {
      // TODO: Implement team member invitation
      console.log("Inviting:", inviteEmail);
      toast({
        title: "Invitation sent",
        description: `Invitation sent to ${inviteEmail}`,
      });
      setInviteEmail("");
    }
  };

  const handleCopyShareUrl = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast({
      title: "Link copied",
      description: "Share link copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "owner":
        return "bg-yellow-100 text-yellow-800";
      case "admin":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleIcon = (role: string) => {
    if (role === "owner") return <Crown className="h-3 w-3" />;
    if (role === "admin") return <Settings className="h-3 w-3" />;
    return null;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Team Header */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">Team Collaboration</h2>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Share Design</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">
                    Share Link
                  </label>
                  <div className="flex items-center space-x-2">
                    <Input 
                      value={shareUrl}
                      readOnly
                      className="flex-1"
                    />
                    <Button 
                      onClick={handleCopyShareUrl}
                      variant="outline" 
                      size="sm"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Anyone with this link can view and collaborate on this design
                  </p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        
        {/* Invite Member */}
        <div className="space-y-3">
          <div className="flex space-x-2">
            <Input
              type="email"
              placeholder="Enter email to invite..."
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="text-sm"
              onKeyDown={(e) => e.key === "Enter" && handleInviteMember()}
            />
            <Button size="sm" onClick={handleInviteMember}>
              <UserPlus className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-slate-500">
            Invite team members to collaborate on designs
          </p>
        </div>
      </div>

      {/* Team Members */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Team Members</h3>
            <span className="text-xs text-slate-500">{teamMembers.length} members</span>
          </div>

          <div className="space-y-3">
            {teamMembers.map((member) => (
              <Card key={member.id} className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={member.avatar} alt={member.name} />
                        <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {member.isOnline && (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {member.name}
                        </p>
                        <Badge className={`text-xs ${getRoleColor(member.role)}`}>
                          <span className="flex items-center space-x-1">
                            {getRoleIcon(member.role)}
                            <span>{member.role}</span>
                          </span>
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 truncate">{member.email}</p>
                      <p className="text-xs text-slate-400">{member.lastSeen}</p>
                    </div>
                  </div>
                  
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="mt-8">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex space-x-3">
              <Avatar className="w-6 h-6">
                <AvatarImage src={teamMembers[1].avatar} />
                <AvatarFallback>M</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-xs text-slate-700">
                  <span className="font-medium">Mike</span> updated the event title
                </p>
                <p className="text-xs text-slate-500">5 minutes ago</p>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <Avatar className="w-6 h-6">
                <AvatarImage src={teamMembers[0].avatar} />
                <AvatarFallback>S</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-xs text-slate-700">
                  <span className="font-medium">Sarah</span> added a new comment
                </p>
                <p className="text-xs text-slate-500">12 minutes ago</p>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <Avatar className="w-6 h-6">
                <AvatarImage src={teamMembers[2].avatar} />
                <AvatarFallback>A</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-xs text-slate-700">
                  <span className="font-medium">Alex</span> exported the design
                </p>
                <p className="text-xs text-slate-500">1 hour ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
