import { describe, it, expect } from 'vitest';
import {
  parseInlineCitations,
  stripIncompleteCitationTag,
} from './citationParser';

describe('citationParser', () => {
  it('strips incomplete citation tags when streaming', () => {
    expect(stripIncompleteCitationTag('Xin chào các bạn <kb')).toBe('Xin chào các bạn ');
    expect(stripIncompleteCitationTag('Đây là tài liệu <web id="1"')).toBe('Đây là tài liệu ');
    expect(stripIncompleteCitationTag('Đoạn văn bình thường')).toBe('Đoạn văn bình thường');
    expect(stripIncompleteCitationTag('Đã đóng thẻ <kb id="1"/>')).toBe('Đã đóng thẻ <kb id="1"/>');
  });

  it('parses inline citations and replaces tags with placeholders', () => {
    const text = 'Theo báo cáo tài chính <kb doc="Báo cáo 2025" chunk="1"/> và quy chế <kb doc="Quy chế" chunk="2"/>.';
    const result = parseInlineCitations(text);

    expect(result.items).toHaveLength(2);
    expect(result.items[0]).toEqual({
      index: 1,
      doc: 'Báo cáo 2025',
      chunk: '1',
      type: 'kb',
    });
    expect(result.items[1]).toEqual({
      index: 2,
      doc: 'Quy chế',
      chunk: '2',
      type: 'kb',
    });
    expect(result.cleanContent).toContain('[1]');
    expect(result.cleanContent).toContain('[2]');
  });
});
