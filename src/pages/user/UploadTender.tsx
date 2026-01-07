import { useRef, useState } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { EmptyState } from '@/components/EmptyState';
import { Upload, FileText, Trash2, FilePlus, Loader2 } from 'lucide-react';

const ACCEPTED_TYPES = ['application/pdf'];

function formatBytes(bytes: number) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export default function UploadTender() {
  const { user } = useAuth();
  const {
    uploadTenderDocument,
    deleteUploadedDocument,
    getUploadedDocumentsByUser,
  } = useData();
  const { toast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tenderName, setTenderName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const uploads = user ? getUploadedDocumentsByUser(user.id) : [];

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    if (file && !ACCEPTED_TYPES.includes(file.type)) {
      toast({
        title: 'Unsupported file type',
        description: 'Please upload a PDF document (.pdf).',
        variant: 'destructive',
      });
      event.target.value = '';
      return;
    }
    if (file && file.size > 25 * 1024 * 1024) {
      toast({
        title: 'File is too large',
        description: 'Maximum allowed size is 25 MB.',
        variant: 'destructive',
      });
      event.target.value = '';
      return;
    }
    setSelectedFile(file);
  };

  const handleUpload = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!user) {
      toast({ title: 'Please log in again.', variant: 'destructive' });
      return;
    }

    if (!tenderName.trim() || !selectedFile) {
      toast({
        title: 'Missing information',
        description: 'Provide a tender name and choose a PDF file.',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));

    uploadTenderDocument({
      userId: user.id,
      tenderName: tenderName.trim(),
      description: description.trim(),
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
    });

    setIsUploading(false);
    setTenderName('');
    setDescription('');
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    toast({
      title: 'Tender uploaded',
      description: 'Your document was uploaded successfully.',
    });
  };

  const handleDelete = (id: string) => {
    deleteUploadedDocument(id);
    toast({
      title: 'Upload removed',
      description: 'The document has been removed from your list.',
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <AppHeader
        title="Upload Tender"
        subtitle="Share your tender documents securely"
      />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload Documents
              </CardTitle>
              <CardDescription>
                Provide a tender title and upload the supporting PDF file
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-5" onSubmit={handleUpload}>
                <div className="space-y-2">
                  <Label htmlFor="tender-title">Tender Title</Label>
                  <Input
                    id="tender-title"
                    placeholder="e.g., Metro Station Revamp"
                    value={tenderName}
                    onChange={(event) => setTenderName(event.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tender-description">Short Description (optional)</Label>
                  <Textarea
                    id="tender-description"
                    placeholder="Add any context or notes for reviewers..."
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    className="min-h-[120px]"
                  />
                </div>

                <div className="space-y-2">
                  <Label>PDF Document</Label>
                  <div
                    className="border border-dashed border-muted-foreground/50 rounded-xl p-6 text-center cursor-pointer hover:bg-muted/50"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <FilePlus className="w-8 h-8 mx-auto text-muted-foreground" />
                    <p className="mt-3 text-sm text-foreground font-medium">
                      {selectedFile ? selectedFile.name : 'Drop your PDF here or click to browse'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Only PDF files up to 25 MB are supported
                    </p>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full sm:w-auto"
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Submit Document
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Uploads</CardTitle>
              <CardDescription>Track documents you have shared</CardDescription>
            </CardHeader>
            <CardContent>
              {uploads.length > 0 ? (
                <div className="space-y-3">
                  {uploads.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 rounded-lg border border-border flex items-start gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{doc.tenderName}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {doc.fileName} • {formatBytes(doc.fileSize)}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Uploaded {new Date(doc.uploadedAt).toLocaleString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => handleDelete(doc.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<FileText className="w-8 h-8 text-muted-foreground" />}
                  title="No uploads yet"
                  description="Once you upload a tender, it will appear here for quick reference."
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
