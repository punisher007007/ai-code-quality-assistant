'use client';

import { useEffect, useState } from 'react';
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
  Download,
  Play,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function ScanRunsPage() {
  const [scanRuns, setScanRuns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    mode: '',
    result: '',
    repo_id: ''
  });

  useEffect(() => {
    loadScanRuns();
  }, [filters]);

  const loadScanRuns = async () => {
    try {
      setLoading(true);
      const params = {
        ...(filters.mode && { mode: filters.mode }),
        ...(filters.result && { result: filters.result }),
        ...(filters.repo_id && { repo_id: parseInt(filters.repo_id) }),
        page: 1,
        page_size: 50
      };
      const response = await apiClient.getScanRuns(params);
      setScanRuns(response.data.items || []);
    } catch (error) {
      console.error('Failed to load scan runs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'running': return <Clock className="h-4 w-4 text-blue-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'pass': return 'text-green-600';
      case 'fail': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getModeColor = (mode: string) => {
    switch (mode) {
      case 'Standard': return 'bg-blue-100 text-blue-800';
      case 'PCI': return 'bg-purple-100 text-purple-800';
      case 'HIPAA': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredScanRuns = scanRuns.filter(run => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        run.repo?.toLowerCase().includes(searchLower) ||
        run.commit?.toLowerCase().includes(searchLower) ||
        run.pr?.toString().includes(searchLower)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Scan Runs</h1>
        <Button onClick={loadScanRuns} variant="outline">
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Total Runs</p>
                <p className="text-2xl font-bold text-gray-900">{scanRuns.length}</p>
              </div>
              <Play className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Successful</p>
                <p className="text-2xl font-bold text-green-600">
                  {scanRuns.filter(r => r.status === 'success').length}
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
                <p className="text-sm font-medium text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-red-600">
                  {scanRuns.filter(r => r.result === 'fail').length}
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
                <p className="text-sm font-medium text-gray-600">Running</p>
                <p className="text-2xl font-bold text-blue-600">
                  {scanRuns.filter(r => r.status === 'running').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search repos, commits, PRs..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
              />
            </div>
            
            <Select value={filters.mode} onValueChange={(value) => setFilters(prev => ({ ...prev, mode: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Compliance Mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Modes</SelectItem>
                <SelectItem value="Standard">Standard</SelectItem>
                <SelectItem value="PCI">PCI DSS</SelectItem>
                <SelectItem value="HIPAA">HIPAA</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.result} onValueChange={(value) => setFilters(prev => ({ ...prev, result: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Result" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Results</SelectItem>
                <SelectItem value="pass">Pass</SelectItem>
                <SelectItem value="fail">Fail</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.repo_id} onValueChange={(value) => setFilters(prev => ({ ...prev, repo_id: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Repository" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Repositories</SelectItem>
                <SelectItem value="1">acme-corp/payment-service</SelectItem>
                <SelectItem value="2">acme-corp/user-api</SelectItem>
                <SelectItem value="3">acme-corp/frontend-app</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Scan Runs Table */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>
            Scan Runs ({filteredScanRuns.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Repository</TableHead>
                  <TableHead>PR #</TableHead>
                  <TableHead>Commit</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Findings</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredScanRuns.map((run) => (
                  <TableRow key={run.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">{run.repo}</TableCell>
                    <TableCell>#{run.pr}</TableCell>
                    <TableCell>
                      <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
                        {run.commit}
                      </code>
                    </TableCell>
                    <TableCell>
                      <Badge className={getModeColor(run.mode)}>
                        {run.mode}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(run.started).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{run.duration}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        {getStatusIcon(run.status)}
                        <span className="ml-2 capitalize">{run.status}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={getResultColor(run.result)}>
                        {run.result}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        {run.high > 0 && (
                          <Badge className="bg-red-500 text-white text-xs">
                            {run.high}H
                          </Badge>
                        )}
                        {run.med > 0 && (
                          <Badge className="bg-yellow-500 text-white text-xs">
                            {run.med}M
                          </Badge>
                        )}
                        {run.low > 0 && (
                          <Badge className="bg-blue-500 text-white text-xs">
                            {run.low}L
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
