import { apiSlice } from '../api/baseApi';

export interface AgentSkillDTO {
  id?: number;
  name: string;
  description?: string;
  systemPrompt: string;
  workspaceId?: string;
  defaultProvider?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const skillApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSkills: builder.query<AgentSkillDTO[], { workspaceId?: string } | void>({
      query: (params) => {
        const wsId = params && typeof params === 'object' && params.workspaceId;
        return {
          url: '/skills',
          params: wsId ? { workspaceId: wsId } : undefined,
        };
      },
      providesTags: ['AgentSkill' as any],
    }),

    getSkillById: builder.query<AgentSkillDTO, number | string>({
      query: (id) => `/skills/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'AgentSkill' as any, id }],
    }),

    createSkill: builder.mutation<AgentSkillDTO, Partial<AgentSkillDTO>>({
      query: (body) => ({
        url: '/skills',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AgentSkill' as any],
    }),

    updateSkill: builder.mutation<AgentSkillDTO, { id: number | string; skill: Partial<AgentSkillDTO> }>({
      query: ({ id, skill }) => ({
        url: `/skills/${id}`,
        method: 'PUT',
        body: skill,
      }),
      invalidatesTags: ['AgentSkill' as any],
    }),

    deleteSkill: builder.mutation<void, number | string>({
      query: (id) => ({
        url: `/skills/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AgentSkill' as any],
    }),
  }),
});

export const {
  useGetSkillsQuery,
  useGetSkillByIdQuery,
  useCreateSkillMutation,
  useUpdateSkillMutation,
  useDeleteSkillMutation,
} = skillApi;

