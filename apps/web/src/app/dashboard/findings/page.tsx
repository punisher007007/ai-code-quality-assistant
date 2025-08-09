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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Search, 
  Filter, 
  ExternalLink, 
  Wrench,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { apiClient, type Finding } from '@/lib/api';

export default function FindingsPage() {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    severity: '',
    tool: '',
    owasp: ''
  });

  useEffect(() => {
    loadFindings();
  }, [filters]);

  const loadFindings = async () => {
    try {
      setLoading(true);
      const params = {
        ...(filters.severity && { severity: filters.severity }),
        ...(filters.tool && { tool: filters.tool }),
        ...(filters.owasp && { owasp: filters.owasp }),
        page: 1,
        page_size: 50
      };
      const response = await apiClient.getFindings(params);
      setFindings(response.data.items || []);
    } catch (error) {
      console.error('Failed to load findings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAutofix = async (findingId: number) => {
    try {
      await apiClient.requestAutofix(findingId);
      // Refresh findings to show updated status
      loadFindings();
    } catch (error) {
      console.error('Failed to request autofix:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return 'bg-red-600 text-white';
      case 'high': return 'bg-red-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const filteredFindings = findings.filter(finding => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        finding.file?.toLowerCase().includes(searchLower) ||
        finding.message?.toLowerCase().includes(searchLower) ||
        finding.rule_id?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Security Findings</h1>
        <Button onClick={loadFindings} variant="outline">
          Refresh
        </Button>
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
                placeholder="Search files, messages, rules..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
              />
            </div>
            
            <Select value={filters.severity} onValueChange={(value) => setFilters(prev => ({ ...prev, severity: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Severities</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.tool} onValueChange={(value) => setFilters(prev => ({ ...prev, tool: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Tool" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Tools</SelectItem>
                <SelectItem value="semgrep">Semgrep</SelectItem>
                <SelectItem value="bandit">Bandit</SelectItem>
                <SelectItem value="eslint">ESLint</SelectItem>
                <SelectItem value="gitleaks">Gitleaks</SelectItem>
                <SelectItem value="trivy">Trivy</SelectItem>
                <SelectItem value="checkov">Checkov</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.owasp} onValueChange={(value) => setFilters(prev => ({ ...prev, owasp: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="OWASP Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Categories</SelectItem>
                <SelectItem value="A01:2021 - Broken Access Control">A01 - Broken Access Control</SelectItem>
                <SelectItem value="A02:2021 - Cryptographic Failures">A02 - Cryptographic Failures</SelectItem>
                <SelectItem value="A03:2021 - Injection">A03 - Injection</SelectItem>
                <SelectItem value="A06:2021 - Vulnerable Components">A06 - Vulnerable Components</SelectItem>
                <SelectItem value="A07:2021 - Identification and Authentication Failures">A07 - Auth Failures</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Findings Table */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>
            Findings ({filteredFindings.length})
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
                  <TableHead>File</TableHead>
                  <TableHead>Tool</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>OWASP</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Repository</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFindings.map((finding) => (
                  <TableRow key={finding.id} className="cursor-pointer hover:bg-gray-50">
                    <TableCell>
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 mr-2 text-gray-400" />
                        <div>
                          <p className="font-medium text-sm">{finding.file}</p>
                          {finding.start_line && (
                            <p className="text-xs text-gray-500">Line {finding.start_line}</p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{finding.tool}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getSeverityColor(finding.severity || '')}>
                        {finding.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-32 truncate text-xs">
                        {finding.owasp_category}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-64 truncate">
                        {finding.message}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{finding.repo_name}</p>
                        <p className="text-xs text-gray-500">PR #{finding.pr_number}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedFinding(finding)}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAutofix(finding.id)}
                          disabled={finding.has_patch}
                        >
                          <Wrench className="h-4 w-4" />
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

      {/* Finding Details Dialog */}
      <Dialog open={!!selectedFinding} onOpenChange={() => setSelectedFinding(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Finding Details
            </DialogTitle>
          </DialogHeader>
          {selectedFinding && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">File</p>
                  <p className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                    {selectedFinding.file}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Tool</p>
                  <Badge variant="outline">{selectedFinding.tool}</Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Severity</p>
                  <Badge className={getSeverityColor(selectedFinding.severity || '')}>
                    {selectedFinding.severity}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Rule ID</p>
                  <p className="text-sm">{selectedFinding.rule_id}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Message</p>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm">{selectedFinding.message}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">OWASP Category</p>
                <Badge variant="outline">{selectedFinding.owasp_category}</Badge>
              </div>

              {selectedFinding.code_preview && (
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">Code Preview</p>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm">
                    {selectedFinding.code_preview}
                  </div>
                </div>
              )}

              <div className="flex space-x-2 pt-4">
                <Button variant="outline" size="sm">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Diff
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleAutofix(selectedFinding.id)}
                  disabled={selectedFinding.has_patch}
                >
                  <Wrench className="h-4 w-4 mr-2" />
                  {selectedFinding.has_patch ? 'Patch Available' : 'Apply Autofix'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
