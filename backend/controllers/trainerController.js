import Trainer from '../models/Trainer.js';
import Member from '../models/Member.js';

export const getTrainers = async (req, res, next) => {
  try {
    const trainers = await Trainer.find(req.tenantFilter).populate('assignedMembers', 'fullName membershipStatus').sort({ trainerName: 1 });
    res.json(trainers);
  } catch (error) {
    next(error);
  }
};

export const createTrainer = async (req, res, next) => {
  try {
    res.status(201).json(await Trainer.create({ ...req.body, gym_id: req.user.gym_id }));
  } catch (error) {
    next(error);
  }
};

export const updateTrainer = async (req, res, next) => {
  try {
    const trainer = await Trainer.findOneAndUpdate({ _id: req.params.id, ...req.tenantFilter }, req.body, { new: true, runValidators: true });
    if (!trainer) {
      res.status(404);
      throw new Error('Trainer not found');
    }
    res.json(trainer);
  } catch (error) {
    next(error);
  }
};

export const deleteTrainer = async (req, res, next) => {
  try {
    const trainer = await Trainer.findOneAndDelete({ _id: req.params.id, ...req.tenantFilter });
    if (!trainer) {
      res.status(404);
      throw new Error('Trainer not found');
    }
    res.json({ message: 'Trainer deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const assignMemberToTrainer = async (req, res, next) => {
  try {
    const [trainer, member] = await Promise.all([
      Trainer.findOne({ _id: req.params.id, ...req.tenantFilter }),
      Member.findOne({ _id: req.body.memberId, ...req.tenantFilter })
    ]);

    if (!trainer) {
      res.status(404);
      throw new Error('Trainer not found');
    }
    if (!member) {
      res.status(404);
      throw new Error('Member not found for this gym');
    }

    await Trainer.updateMany(
      { gym_id: req.user.gym_id, assignedMembers: member._id },
      { $pull: { assignedMembers: member._id } }
    );
    trainer.assignedMembers.addToSet(member._id);
    member.trainerAssigned = trainer._id;
    await Promise.all([trainer.save(), member.save()]);

    const updatedTrainer = await Trainer.findOne({ _id: trainer._id, ...req.tenantFilter })
      .populate('assignedMembers', 'fullName membershipStatus phoneNumber');
    res.json(updatedTrainer);
  } catch (error) {
    next(error);
  }
};

export const removeMemberFromTrainer = async (req, res, next) => {
  try {
    const [trainer, member] = await Promise.all([
      Trainer.findOne({ _id: req.params.id, ...req.tenantFilter }),
      Member.findOne({ _id: req.params.memberId, ...req.tenantFilter })
    ]);

    if (!trainer || !member) {
      res.status(404);
      throw new Error('Trainer or member not found for this gym');
    }

    trainer.assignedMembers.pull(member._id);
    if (String(member.trainerAssigned || '') === String(trainer._id)) {
      member.trainerAssigned = undefined;
    }
    await Promise.all([trainer.save(), member.save()]);

    const updatedTrainer = await Trainer.findOne({ _id: trainer._id, ...req.tenantFilter })
      .populate('assignedMembers', 'fullName membershipStatus phoneNumber');
    res.json(updatedTrainer);
  } catch (error) {
    next(error);
  }
};
