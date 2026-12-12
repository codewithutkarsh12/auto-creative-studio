// Trusted host-side extension through the experimental AvatarStateDefinition contract.
// Use instance.update({state: lean}) with the kit's JavaScript mount. Do not import as JSON.
export const lean = Object.freeze({
  id:'studio-lean',
  pose(context) {
    return {...context.rest(), roll:-7+context.wave(3), squintL:0.18, squintR:0.08};
  }
});
