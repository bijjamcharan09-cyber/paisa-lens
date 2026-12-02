import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { Label } from '@/components/ui/Label';

export function Settings() {
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Customize the look and feel of PaisaLens</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="theme-toggle" className="flex flex-col gap-1">
                <span>Dark Mode</span>
                <span className="text-xs text-muted-foreground">
                  Switch to dark theme
                </span>
              </Label>
              <Switch id="theme-toggle" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Features</CardTitle>
            <CardDescription>Configure on-device AI categorization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="ai-toggle" className="flex flex-col gap-1">
                <span>Enable AI Categorization</span>
                <span className="text-xs text-muted-foreground">
                  Use on-device models for smart categorization
                </span>
              </Label>
              <Switch id="ai-toggle" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="webgpu-toggle" className="flex flex-col gap-1">
                <span>WebGPU Acceleration</span>
                <span className="text-xs text-muted-foreground">
                  Use GPU for faster AI inference
                </span>
              </Label>
              <Switch id="webgpu-toggle" defaultChecked />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="notifications" className="flex flex-col gap-1">
                <span>Enable Notifications</span>
              </Label>
              <Switch id="notifications" defaultChecked />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Version Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              PaisaLens v1.0.0
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Built with privacy-first architecture
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}