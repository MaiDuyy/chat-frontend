'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AgentSkillDTO,
  useCreateSkillMutation,
  useUpdateSkillMutation,
} from '@/src/redux/feature/skillApi';
import { Loader2, Sparkles, Wrench } from 'lucide-react';
import { toast } from 'sonner';

interface AgentEditorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  skill?: AgentSkillDTO | null;
  workspaceId?: string;
  onSuccess?: () => void;
}

export function AgentEditorModal({
  open,
  onOpenChange,
  skill,
  workspaceId,
  onSuccess,
}: AgentEditorModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [defaultProvider, setDefaultProvider] = useState('GEMINI');

  const [createSkill, { isLoading: isCreating }] = useCreateSkillMutation();
  const [updateSkill, { isLoading: isUpdating }] = useUpdateSkillMutation();

  const isSaving = isCreating || isUpdating;

  useEffect(() => {
    if (skill) {
      setName(skill.name || '');
      setDescription(skill.description || '');
      setSystemPrompt(skill.systemPrompt || '');
      setDefaultProvider(skill.defaultProvider || 'GEMINI');
    } else {
      setName('');
      setDescription('');
      setSystemPrompt('');
      setDefaultProvider('GEMINI');
    }
  }, [skill, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Vui lòng nhập tên kỹ năng/agent');
      return;
    }
    if (!systemPrompt.trim()) {
      toast.error('Vui lòng nhập hướng dẫn hệ thống (System Prompt)');
      return;
    }

    try {
      if (skill && skill.id) {
        await updateSkill({
          id: skill.id,
          skill: {
            name: name.trim(),
            description: description.trim(),
            systemPrompt: systemPrompt.trim(),
            defaultProvider,
            workspaceId: workspaceId || skill.workspaceId,
          },
        }).unwrap();
        toast.success('Cập nhật kỹ năng thành công');
      } else {
        await createSkill({
          name: name.trim(),
          description: description.trim(),
          systemPrompt: systemPrompt.trim(),
          defaultProvider,
          workspaceId: workspaceId || undefined,
        }).unwrap();
        toast.success('Tạo kỹ năng mới thành công');
      }

      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Có lỗi xảy ra khi lưu kỹ năng');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col p-6">
        <DialogHeader className="border-b pb-3">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-primary" />
            <DialogTitle className="text-base font-semibold">
              {skill ? 'Chỉnh sửa kỹ năng Agent' : 'Tạo kỹ năng Agent mới'}
            </DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 overflow-auto py-4 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="skill-name" className="text-xs font-semibold">
              Tên kỹ năng / Chuyên gia <span className="text-destructive">*</span>
            </Label>
            <Input
              id="skill-name"
              placeholder="VD: Trợ lý tóm tắt tài liệu tài chính"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-xs h-9"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="skill-desc" className="text-xs font-semibold">
              Mô tả ngắn gọn
            </Label>
            <Input
              id="skill-desc"
              placeholder="VD: Hỗ trợ phân tích báo cáo quý và bóc tách bảng cân đối kế toán"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-xs h-9"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="provider" className="text-xs font-semibold">
              Mô hình mặc định
            </Label>
            <Select value={defaultProvider} onValueChange={setDefaultProvider}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="Chọn mô hình" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GEMINI">Google Gemini 2.5 Flash</SelectItem>
                <SelectItem value="OPENAI">OpenAI GPT-4o</SelectItem>
                <SelectItem value="ANTHROPIC">Anthropic Claude 3.5 Sonnet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="system-prompt" className="text-xs font-semibold">
                Hướng dẫn hệ thống (System Prompt) <span className="text-destructive">*</span>
              </Label>
              <span className="text-[10px] text-muted-foreground font-mono">
                {systemPrompt.length} ký tự
              </span>
            </div>
            <Textarea
              id="system-prompt"
              placeholder="Bạn là một chuyên gia phân tích tài chính cấp cao. Khi trả lời hãy luôn trích dẫn nguồn văn bản và tóm tắt theo gạch đầu dòng..."
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={8}
              className="text-xs font-mono leading-relaxed"
              required
            />
          </div>

          <DialogFooter className="border-t pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
              className="text-xs"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="text-xs gap-1.5"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{skill ? 'Lưu thay đổi' : 'Tạo kỹ năng'}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

