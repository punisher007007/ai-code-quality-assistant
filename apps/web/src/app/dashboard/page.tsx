'use client';

import { useEffect, useState } from 'react';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  Shield,
  ExternalLink,
  Download
} from 'lucide-react';
import { apiClient, type OverviewMetrics, type ScanRunSummary } from '@/lib/api';

export default function OverviewPage() {
  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [selectedRun, setSelectedRun] = useState<ScanRunSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      const response = await apiClient.getOverviewMetrics();
      setMetrics(response.data);
    } catch (error) {
      console.error('Failed to load metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-600';
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'pass': return 'text-green-600';
      case 'fail': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Overview</h1>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Overview</h1>
        <div className="text-center py-12">
          <p className="text-gray-500">Failed to load metrics. Please try again.</p>
          <Button onClick={loadMetrics} className="mt-4">Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Overview</h1>
        <Button onClick={loadMetrics} variant="outline">
          Refresh
        </Button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">PRs Scanned (7d)</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.prs_scanned_7d}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">High Findings (7d)</p>
                <p className="text-2xl font-bold text-red-600">{metrics.high_findings_7d}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Mean Time to Fix</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatDuration(metrics.mean_time_to_fix_minutes)}
                </p>
              </div>
              <Clock className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Compliance Coverage</p>
                <div className="flex space-x-1 mt-2">
                  <div className="flex-1 bg-blue-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${metrics.compliance_mode_coverage.standard}%` }}
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {metrics.compliance_mode_coverage.standard}% Standard
                </p>
              </div>
              <Shield className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Latest Scan Runs */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Latest Scan Runs</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Repository</TableHead>
                <TableHead>PR #</TableHead>
                <TableHead>Commit</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Findings</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metrics.latest_runs.map((run) => (
                <TableRow key={run.id} className="cursor-pointer hover:bg-gray-50">
                  <TableCell className="font-medium">{run.repo}</TableCell>
                  <TableCell>#{run.pr}</TableCell>
                  <TableCell>
                    <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
                      {run.commit}
                    </code>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{run.mode}</Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(run.started).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{run.duration}</TableCell>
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
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedRun(run)}
                    >
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Scan Run Details Dialog */}
      <Dialog open={!!selectedRun} onOpenChange={() => setSelectedRun(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Scan Run Details - {selectedRun?.repo} PR #{selectedRun?.pr}
            </DialogTitle>
          </DialogHeader>
          {selectedRun && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Commit</p>
                  <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                    {selectedRun.commit}
                  </code>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Mode</p>
                  <Badge variant="outline">{selectedRun.mode}</Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Duration</p>
                  <p className="text-sm">{selectedRun.duration}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Result</p>
                  <span className={getResultColor(selectedRun.result)}>
                    {selectedRun.result}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Summary</p>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <ul className="space-y-1 text-sm">
                    <li>• Found {selectedRun.high + selectedRun.med + selectedRun.low} total findings</li>
                    <li>• {selectedRun.high} high severity issues require attention</li>
                    <li>• Compliance mode: {selectedRun.mode}</li>
                    <li>• OWASP categories: A03:2021 - Injection, A06:2021 - Vulnerable Components</li>
                  </ul>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button variant="outline" size="sm">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View PR
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download SARIF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
