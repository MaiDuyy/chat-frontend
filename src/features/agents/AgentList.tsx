'use client';

import { useState } from 'react';
import {
  AgentSkillDTO,
  useGetSkillsQuery,
  useDeleteSkillMutation,
} from '@/src/redux/feature/skillApi';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Bot,
  Plus,
  Wrench,
  Pencil,
  Trash2,
  Loader2,
  Sparkles,
  Building2,
  Clock,
} from 'lucide-react';
import { AgentEditorModal } from './AgentEditorModal';
import { toast } from 'sonner';

interface AgentListProps {
  workspaceId?: string;
}

export function AgentList({ workspaceId }: AgentListProps) {
  const { data: skills = [], isLoading, refetch } = useGetSkillsQuery(
    workspaceId ? { workspaceId } : undefined
  );
  const [deleteSkill, { isLoading: isDeleting }] = useDeleteSkillMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<AgentSkillDTO | null>(null);

  const handleEdit = (skill: AgentSkillDTO) => {
    setEditingSkill(skill);
    setModalOpen(true);
  };

  const handleCreate = () => {
    setEditingSkill(null);
    setModalOpen(true);
  };

  const handleDelete = async (id: number | undefined, name: string) => {
    if (!id) return;
    if (!confirm(`Bạn có chắc muốn xóa kỹ năng "${name}"?`)) return;

    try {
      await deleteSkill(id).unwrap();
      toast.success('Đã xóa kỹ năng thành công');
    } catch {
      toast.error('Lỗi khi xóa kỹ năng');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-16 text-muted-foreground gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-xs">Đang tải danh sách kỹ năng Agent...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Danh sách kỹ năng hoạt động ({skills.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Các kỹ năng và prompt định hình phong cách phản hồi cho Agent trong workspace
          </p>
        </div>

        <Button onClick={handleCreate} size="sm" className="gap-1.5 text-xs">
          <Plus className="w-4 h-4" />
          <span>Thêm kỹ năng mới</span>
        </Button>
      </div>

      {/* Skills Grid */}
      {skills.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 border border-dashed rounded-lg text-center text-muted-foreground gap-3">
          <Bot className="w-10 h-10 opacity-30" />
          <div>
            <p className="text-sm font-semibold">Chưa có kỹ năng Agent nào</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Tạo kỹ năng đầu tiên để tùy biến phong cách trả lời cho AI Assistant
            </p>
          </div>
          <Button onClick={handleCreate} size="sm" variant="outline" className="gap-1.5 text-xs">
            <Plus className="w-3.5 h-3.5" />
            <span>Tạo kỹ năng ngay</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.map((skill) => (
            <Card
              key={skill.id}
              className="p-4 border-border/80 hover:border-primary/40 transition-all flex flex-col justify-between shadow-xs bg-card group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Wrench className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-foreground truncate max-w-[180px]">
                        {skill.name}
                      </h3>
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 mt-0.5 font-mono">
                        {skill.defaultProvider || 'GEMINI'}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleEdit(skill)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleDelete(skill.id, skill.name)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {skill.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {skill.description}
                  </p>
                )}

                <div className="p-2.5 rounded bg-muted/40 border border-border/40 font-mono text-[11px] text-muted-foreground line-clamp-3">
                  {skill.systemPrompt}
                </div>
              </div>

              <div className="pt-3 border-t border-border/60 flex items-center justify-between text-[10px] text-muted-foreground mt-4">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3 h-3" />
                  {skill.workspaceId || 'Toàn hệ thống'}
                </span>
                {skill.createdAt && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(skill.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      <AgentEditorModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        skill={editingSkill}
        workspaceId={workspaceId}
        onSuccess={() => refetch()}
      />
    </div>
  );
}

