// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

/// @title CrowdChain: all-or-nothing crowdfunding held in escrow
/// @notice Pledges stay in this contract until the deadline. If the goal is met the creator can
///         claim them once. If it is not, or the creator cancels, each backer can take theirs back.
contract CrowdChain {
    struct Campaign {
        address creator;
        uint64 deadline;
        bool claimed;
        bool cancelled;
        uint128 goal;
        uint128 pledged; // total pledged, never reduced, so the outcome cannot change after the deadline
        string title;
        string story;
        bytes32 picture; // keccak-256 of the picture, which is kept outside the chain. Zero if there is none
    }

    enum State { Open, Funded, Failed, Claimed, Cancelled }

    uint64 public constant MAX_DURATION = 180 days;
    uint256 public campaignCount;
    mapping(uint256 id => Campaign) private _campaigns;
    mapping(uint256 id => mapping(address backer => uint256)) public pledgeOf;

    event Created(uint256 indexed id, address indexed creator, uint256 goal, uint64 deadline, string title);
    event Pledged(uint256 indexed id, address indexed backer, uint256 amount);
    event Claimed(uint256 indexed id, address indexed creator, uint256 amount);
    event Refunded(uint256 indexed id, address indexed backer, uint256 amount);
    event Cancelled(uint256 indexed id);

    error UnknownCampaign();
    error EmptyTitle();
    error BadGoal();
    error BadDeadline();
    error NothingPledged();
    error NotCreator();
    error WrongState(State state);
    error TransferFailed();

    function create(string calldata title, string calldata story, uint128 goal, uint64 deadline, bytes32 picture)
        external
        returns (uint256 id)
    {
        if (bytes(title).length == 0) revert EmptyTitle();
        if (goal == 0) revert BadGoal();
        if (deadline <= block.timestamp || deadline > block.timestamp + MAX_DURATION) revert BadDeadline();
        id = campaignCount++;
        Campaign storage c = _campaigns[id];
        (c.creator, c.deadline, c.goal, c.title, c.story) = (msg.sender, deadline, goal, title, story);
        c.picture = picture;
        emit Created(id, msg.sender, goal, deadline, title);
    }

    function pledge(uint256 id) external payable {
        _require(id, State.Open);
        if (msg.value == 0) revert NothingPledged();
        // Cannot overflow uint128 in practice: that would need more ether than exists.
        _campaigns[id].pledged += uint128(msg.value);
        pledgeOf[id][msg.sender] += msg.value;
        emit Pledged(id, msg.sender, msg.value);
    }

    /// @notice Pays the creator once, after a successful campaign ends.
    function claim(uint256 id) external {
        Campaign storage c = _campaigns[id];
        if (msg.sender != c.creator) revert NotCreator();
        _require(id, State.Funded);
        c.claimed = true; // recorded before paying, so a re-entrant call finds nothing left to claim
        emit Claimed(id, msg.sender, c.pledged);
        _pay(msg.sender, c.pledged);
    }

    /// @notice Returns the caller's own pledge from a failed or cancelled campaign.
    function refund(uint256 id) external {
        State s = stateOf(id);
        if (s != State.Failed && s != State.Cancelled) revert WrongState(s);
        uint256 amount = pledgeOf[id][msg.sender];
        if (amount == 0) revert NothingPledged();
        pledgeOf[id][msg.sender] = 0;
        emit Refunded(id, msg.sender, amount);
        _pay(msg.sender, amount);
    }

    function cancel(uint256 id) external {
        if (msg.sender != _campaigns[id].creator) revert NotCreator();
        _require(id, State.Open);
        _campaigns[id].cancelled = true;
        emit Cancelled(id);
    }

    function stateOf(uint256 id) public view returns (State) {
        Campaign storage c = _campaigns[id];
        if (c.creator == address(0)) revert UnknownCampaign();
        if (c.cancelled) return State.Cancelled;
        if (c.claimed) return State.Claimed;
        if (block.timestamp < c.deadline) return State.Open;
        return c.pledged >= c.goal ? State.Funded : State.Failed;
    }

    function campaign(uint256 id) external view returns (Campaign memory, State) {
        return (_campaigns[id], stateOf(id));
    }

    function _require(uint256 id, State wanted) private view {
        State s = stateOf(id);
        if (s != wanted) revert WrongState(s);
    }

    function _pay(address to, uint256 amount) private {
        (bool ok,) = to.call{value: amount}("");
        if (!ok) revert TransferFailed();
    }
}
