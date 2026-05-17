export const tenantScope = (req, res, next) => {
  if (!req.user?.gym_id) {
    res.status(403);
    return next(new Error('Tenant context is missing from authentication token'));
  }
  req.tenantFilter = { gym_id: req.user.gym_id };
  next();
};
