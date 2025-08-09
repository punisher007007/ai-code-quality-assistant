'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Search, 
  Filter, 
  ExternalLink, 
  GitPullRequest,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle
} from 'lucide-react';

// Mock data for pull requests
const mockPullRequests = [
  {
    id: 1,
    repo: "acme-corp/payment-service",
    number: 42,
    title: "Add payment validation middleware",
    author: "john.doe",
    status: "scanned",
    result: "fail",
    updatedAt: "2024-12-20T14:22:00Z",
    findings: { high: 2, medium: 3, low: 1 }
  },
  {
    id: 2,
    repo: "acme-corp/user-api",
    number: 38,
    title: "Implement OAuth2 authentication",
    author: "jane.smith",
    status: "scanning",
    result: null,
    updatedAt: "2024-12-20T13:45:00Z",
    findings: { high: 0, medium: 0, low: 0 }
  },
  {
    id: 3,
    repo: "acme-corp/frontend-app",
    number: 156,
    title: "Update dependencies and fix security issues",
    author: "bob.wilson",
    status: "scanned",
    result: "pass",
    updatedAt: "2024-12-20T11:30:00Z",
    findings: { high: 0, medium: 1, low: 3 }
  },
  {
    id: 4,
    repo: "acme-corp/payment-service",
    number: 41,
    title: "Refactor database connection handling",
    author: "alice.brown",
    status: "pending",
    result: null,
    updatedAt: "2024-12-20T10:15:00Z",
    findings: { high: 0, medium: 0, low: 0 }
  },
];

export default function PullRequestsPage() {
  const [pullRequests] = useState(mockPullRequests);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    repo: ''
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scanned': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'scanning': return <Clock className="h-4 w-4 text-blue-600" />;
      case 'pending': return <Clock className="h-4 w-4 text-gray-600" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getResultColor = (result: string | null) => {
    switch (result) {
      case 'pass': return 'text-green-600';
      case 'fail': return 'text-red-600';
      default: return 'text-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scanned': return 'bg-green-100 text-green-800';
      case 'scanning': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredPullRequests = pullRequests.filter(pr => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        pr.title.toLowerCase().includes(searchLower) ||
        pr.author.toLowerCase().includes(searchLower) ||
        pr.number.toString().includes(searchLower)
      );
    }
    if (filters.status && pr.status !== filters.status) return false;
    if (filters.repo && pr.repo !== filters.repo) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Pull Requests</h1>
        <Button variant="outline">
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Total PRs</p>
                <p className="text-2xl font-bold text-gray-900">{pullRequests.length}</p>
              </div>
              <GitPullRequest className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Scanned</p>
                <p className="text-2xl font-bold text-green-600">
                  {pullRequests.filter(pr => pr.status === 'scanned').length}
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
                <p className="text-sm font-medium text-gray-600">Failed Scans</p>
                <p className="text-2xl font-bold text-red-600">
                  {pullRequests.filter(pr => pr.result === 'fail').length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">High Findings</p>
                <p className="text-2xl font-bold text-orange-600">
                  {pullRequests.reduce((sum, pr) => sum + pr.findings.high, 0)}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search PRs, titles, authors..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
              />
            </div>
            
            <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Statuses</SelectItem>
                <SelectItem value="scanned">Scanned</SelectItem>
                <SelectItem value="scanning">Scanning</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.repo} onValueChange={(value) => setFilters(prev => ({ ...prev, repo: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Repository" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Repositories</SelectItem>
                <SelectItem value="acme-corp/payment-service">acme-corp/payment-service</SelectItem>
                <SelectItem value="acme-corp/user-api">acme-corp/user-api</SelectItem>
                <SelectItem value="acme-corp/frontend-app">acme-corp/frontend-app</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Pull Requests Table */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>
            Pull Requests ({filteredPullRequests.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Repository</TableHead>
                <TableHead>PR #</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Findings</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPullRequests.map((pr) => (
                <TableRow key={pr.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">{pr.repo}</TableCell>
                  <TableCell>#{pr.number}</TableCell>
                  <TableCell>
                    <div className="max-w-64 truncate">{pr.title}</div>
                  </TableCell>
                  <TableCell>{pr.author}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      {getStatusIcon(pr.status)}
                      <Badge className={`ml-2 ${getStatusColor(pr.status)}`}>
                        {pr.status}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={getResultColor(pr.result)}>
                      {pr.result || '-'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-1">
                      {pr.findings.high > 0 && (
                        <Badge className="bg-red-500 text-white text-xs">
                          {pr.findings.high}H
                        </Badge>
                      )}
                      {pr.findings.medium > 0 && (
                        <Badge className="bg-yellow-500 text-white text-xs">
                          {pr.findings.medium}M
                        </Badge>
                      )}
                      {pr.findings.low > 0 && (
                        <Badge className="bg-blue-500 text-white text-xs">
                          {pr.findings.low}L
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{formatDate(pr.updatedAt)}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        View Scan
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
