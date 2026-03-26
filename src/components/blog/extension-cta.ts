import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { CTACardBlock } from './CTACardBlock';

export default Node.create({
  name: 'ctaCard',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      id: { default: '' },
      title: { default: '' },
      paragraph: { default: '' },
      buttonText: { default: '' },
      buttonLink: { default: '' },
      position: { default: 0 },
      bgColor: { default: '#F15C20' },
      buttonColor: { default: '#ffffff' },
      textColor: { default: '#ffffff' },
      textAlign: { default: 'center' },
      fontSize: { default: 18 },
      ctaType: { default: 'button' },
      inputPlaceholder: { default: 'Enter your email...' },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'cta-card',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['cta-card', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CTACardBlock);
  },
});
