'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  GitBranch, 
  Plus, 
  ExternalLink,
  Calendar,
  CheckCircle
} from 'lucide-react';

// Mock data for repositories
const mockRepositories = [
  {
    id: 1,
    name: "acme-corp/payment-service",
    defaultBranch: "main",
    installedAt: "2024-11-20T10:30:00Z",
    status: "active",
    lastScan: "2024-12-20T14:22:00Z"
  },
  {
    id: 2,
    name: "acme-corp/user-api",
    defaultBranch: "main",
    installedAt: "2024-12-05T16:45:00Z",
    status: "active",
    lastScan: "2024-12-19T09:15:00Z"
  },
  {
    id: 3,
    name: "acme-corp/frontend-app",
    defaultBranch: "main",
    installedAt: "2024-12-13T08:20:00Z",
    status: "active",
    lastScan: "2024-12-20T11:30:00Z"
  },
];

export default function RepositoriesPage() {
  const [repositories] = useState(mockRepositories);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-gray-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Repositories</h1>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Connect Repository
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Total Repositories</p>
                <p className="text-2xl font-bold text-gray-900">{repositories.length}</p>
              </div>
              <GitBranch className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Active Repositories</p>
                <p className="text-2xl font-bold text-green-600">
                  {repositories.filter(r => r.status === 'active').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Recently Added</p>
                <p className="text-2xl font-bold text-blue-600">
                  {repositories.filter(r => {
                    const installedDate = new Date(r.installedAt);
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return installedDate > weekAgo;
                  }).length}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Repositories Table */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Connected Repositories</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Repository Name</TableHead>
                <TableHead>Default Branch</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Installed At</TableHead>
                <TableHead>Last Scan</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {repositories.map((repo) => (
                <TableRow key={repo.id} className="hover:bg-gray-50">
                  <TableCell>
                    <div className="flex items-center">
                      <GitBranch className="h-4 w-4 mr-2 text-gray-400" />
                      <span className="font-medium">{repo.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{repo.defaultBranch}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${getStatusColor(repo.status)}`} />
                      <span className="capitalize">{repo.status}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {formatDate(repo.installedAt)}
                  </TableCell>
                  <TableCell>
                    {formatDate(repo.lastScan)}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        Settings
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Connect Repository Instructions */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>How to Connect a Repository</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">GitHub App Installation</h4>
              <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
                <li>Install the Sentinel QA GitHub App on your organization</li>
                <li>Select the repositories you want to scan</li>
                <li>Configure webhook URL: <code className="bg-blue-100 px-1 rounded">https://your-api-domain/webhooks/github</code></li>
                <li>Repositories will appear here automatically after installation</li>
              </ol>
            </div>
            
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="font-medium text-yellow-900 mb-2">Required Permissions</h4>
              <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
                <li>Read access to repository contents</li>
                <li>Read access to pull requests</li>
                <li>Write access to checks (for status updates)</li>
                <li>Write access to pull request comments</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
