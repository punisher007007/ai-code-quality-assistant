'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Save, 
  Shield,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { apiClient, type Policy } from '@/lib/api';

export default function PoliciesPage() {
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [orgId, setOrgId] = useState('acme-corp');

  useEffect(() => {
    loadPolicy();
  }, [orgId]);

  const loadPolicy = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getPolicy(orgId);
      setPolicy(response.data);
    } catch (error) {
      // If no policy exists, create a default one
      setPolicy({
        id: 0,
        org_id: orgId,
        min_severity_to_fail: 'High',
        require_formatting: true,
        allow_autofix: false,
        mode: 'Standard',
        updated_at: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  const savePolicy = async () => {
    if (!policy) return;
    
    try {
      setSaving(true);
      if (policy.id === 0) {
        // Create new policy
        const response = await apiClient.createOrUpdatePolicy({
          org_id: policy.org_id,
          min_severity_to_fail: policy.min_severity_to_fail,
          require_formatting: policy.require_formatting,
          allow_autofix: policy.allow_autofix,
          mode: policy.mode
        });
        setPolicy(response.data);
      } else {
        // Update existing policy
        const response = await apiClient.updatePolicy(orgId, {
          min_severity_to_fail: policy.min_severity_to_fail,
          require_formatting: policy.require_formatting,
          allow_autofix: policy.allow_autofix,
          mode: policy.mode
        });
        setPolicy(response.data);
      }
    } catch (error) {
      console.error('Failed to save policy:', error);
    } finally {
      setSaving(false);
    }
  };

  const updatePolicy = (updates: Partial<Policy>) => {
    if (!policy) return;
    setPolicy({ ...policy, ...updates });
  };

  const getModeDescription = (mode: string) => {
    switch (mode) {
      case 'Standard':
        return 'Basic security scanning with standard rules';
      case 'PCI':
        return 'Payment Card Industry compliance requirements';
      case 'HIPAA':
        return 'Healthcare compliance with strict security standards';
      default:
        return '';
    }
  };

  const getSeverityDescription = (severity: string) => {
    switch (severity) {
      case 'Low':
        return 'Only critical and high severity findings will fail builds';
      case 'Medium':
        return 'Medium, high, and critical findings will fail builds';
      case 'High':
        return 'Only high and critical findings will fail builds';
      case 'Critical':
        return 'Only critical findings will fail builds';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Policies</h1>
        <Card className="rounded-2xl animate-pulse">
          <CardContent className="p-6">
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded w-3/4"></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!policy) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Policies</h1>
        <div className="text-center py-12">
          <p className="text-gray-500">Failed to load policy. Please try again.</p>
          <Button onClick={loadPolicy} className="mt-4">Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Security Policies</h1>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Label htmlFor="org-select">Organization:</Label>
            <Select value={orgId} onValueChange={setOrgId}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="acme-corp">acme-corp</SelectItem>
                <SelectItem value="example-org">example-org</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={savePolicy} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Policy'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compliance Mode */}
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Compliance Mode
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="mode">Compliance Standard</Label>
              <Select 
                value={policy.mode} 
                onValueChange={(value) => updatePolicy({ mode: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Standard">Standard</SelectItem>
                  <SelectItem value="PCI">PCI DSS</SelectItem>
                  <SelectItem value="HIPAA">HIPAA</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-gray-500 mt-1">
                {getModeDescription(policy.mode)}
              </p>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Current Mode: {policy.mode}</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                {policy.mode === 'Standard' && (
                  <>
                    <li>• Basic SAST and dependency scanning</li>
                    <li>• Standard OWASP Top 10 coverage</li>
                    <li>• Secret detection</li>
                  </>
                )}
                {policy.mode === 'PCI' && (
                  <>
                    <li>• Enhanced data protection scanning</li>
                    <li>• Payment data handling validation</li>
                    <li>• Encryption requirement checks</li>
                    <li>• Network security validation</li>
                  </>
                )}
                {policy.mode === 'HIPAA' && (
                  <>
                    <li>• Healthcare data protection</li>
                    <li>• PHI handling validation</li>
                    <li>• Access control verification</li>
                    <li>• Audit trail requirements</li>
                  </>
                )}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Failure Thresholds */}
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Failure Thresholds
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="severity">Minimum Severity to Fail Build</Label>
              <Select 
                value={policy.min_severity_to_fail} 
                onValueChange={(value) => updatePolicy({ min_severity_to_fail: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-gray-500 mt-1">
                {getSeverityDescription(policy.min_severity_to_fail)}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 mt-4">
              <div className="text-center">
                <div className="w-full h-8 bg-red-600 rounded mb-1"></div>
                <span className="text-xs">Critical</span>
              </div>
              <div className="text-center">
                <div className="w-full h-8 bg-red-500 rounded mb-1"></div>
                <span className="text-xs">High</span>
              </div>
              <div className="text-center">
                <div className="w-full h-8 bg-yellow-500 rounded mb-1"></div>
                <span className="text-xs">Medium</span>
              </div>
              <div className="text-center">
                <div className="w-full h-8 bg-blue-500 rounded mb-1"></div>
                <span className="text-xs">Low</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Code Quality Settings */}
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Code Quality Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="formatting">Require Code Formatting</Label>
                <p className="text-sm text-gray-500">
                  Enforce consistent code formatting standards
                </p>
              </div>
              <Switch
                id="formatting"
                checked={policy.require_formatting}
                onCheckedChange={(checked) => updatePolicy({ require_formatting: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="autofix">Allow Automatic Fixes</Label>
                <p className="text-sm text-gray-500">
                  Enable AI-powered automatic security fixes
                </p>
              </div>
              <Switch
                id="autofix"
                checked={policy.allow_autofix}
                onCheckedChange={(checked) => updatePolicy({ allow_autofix: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Policy Status */}
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckCircle className="h-5 w-5 mr-2" />
              Policy Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Policy Active</span>
              <Badge variant="default" className="bg-green-500">
                Active
              </Badge>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Last Updated</span>
              <span className="text-sm text-gray-500">
                {new Date(policy.updated_at).toLocaleDateString()}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Organization</span>
              <Badge variant="outline">{policy.org_id}</Badge>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Policy Summary</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Compliance mode: <strong>{policy.mode}</strong></li>
                <li>• Fail threshold: <strong>{policy.min_severity_to_fail}</strong> severity</li>
                <li>• Code formatting: <strong>{policy.require_formatting ? 'Required' : 'Optional'}</strong></li>
                <li>• Automatic fixes: <strong>{policy.allow_autofix ? 'Enabled' : 'Disabled'}</strong></li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
