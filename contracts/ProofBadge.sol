// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title ProofBadge — verifiable on-chain attendance badges
/// @notice Minimal, dependency-free ERC-721. The event organizer (issuer)
///  mints one badge per attendee. Each badge records its event id and a
///  metadata URI (artwork + event details, e.g. on IPFS).
/// @dev Demo contract — NOT deployed, NOT audited. Intended deploy targets:
///  Gnosis Chain (near-zero gas, where POAP minted) and Base. No mainnet
///  deployment, no real value, no wallets involved in this repo.

contract ProofBadge {
    string public name = "ProofBadge";
    string public symbol = "PBADGE";

    address public owner;
    uint256 public nextTokenId = 1;

    struct Badge {
        uint256 eventId;
        address holder;
        string tokenURI;
        uint256 issuedAt;
    }

    mapping(uint256 => Badge) public badges;
    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;
    mapping(uint256 => address) private _approvals;
    mapping(address => mapping(address => bool)) private _operatorApprovals;

    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event BadgeIssued(uint256 indexed tokenId, uint256 indexed eventId, address indexed holder);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);
    event ApprovalForAll(address indexed owner, address indexed operator, bool approved);

    error NotOwner();
    error NotAuthorized();
    error NonexistentToken();
    error ZeroAddress();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /// @notice Issue a badge to an attendee. Only the organizer (owner) can mint.
    function issueBadge(uint256 eventId, address holder, string calldata tokenURI_)
        external
        onlyOwner
        returns (uint256 tokenId)
    {
        if (holder == address(0)) revert ZeroAddress();
        tokenId = nextTokenId++;
        badges[tokenId] = Badge({
            eventId: eventId,
            holder: holder,
            tokenURI: tokenURI_,
            issuedAt: block.timestamp
        });
        _owners[tokenId] = holder;
        _balances[holder] += 1;
        emit Transfer(address(0), holder, tokenId);
        emit BadgeIssued(tokenId, eventId, holder);
    }

    /// @notice Verify a badge: returns its event, holder and issue time.
    function verify(uint256 tokenId)
        external
        view
        returns (uint256 eventId, address holder, uint256 issuedAt)
    {
        if (_owners[tokenId] == address(0)) revert NonexistentToken();
        Badge storage b = badges[tokenId];
        return (b.eventId, b.holder, b.issuedAt);
    }

    // --- Minimal ERC-721 surface ---

    function balanceOf(address holder) external view returns (uint256) {
        if (holder == address(0)) revert ZeroAddress();
        return _balances[holder];
    }

    function ownerOf(uint256 tokenId) external view returns (address) {
        address o = _owners[tokenId];
        if (o == address(0)) revert NonexistentToken();
        return o;
    }

    function tokenURI(uint256 tokenId) external view returns (string memory) {
        if (_owners[tokenId] == address(0)) revert NonexistentToken();
        return badges[tokenId].tokenURI;
    }

    function approve(address to, uint256 tokenId) external {
        address o = _owners[tokenId];
        if (o == address(0)) revert NonexistentToken();
        if (msg.sender != o && !_operatorApprovals[o][msg.sender]) revert NotAuthorized();
        _approvals[tokenId] = to;
        emit Approval(o, to, tokenId);
    }

    function getApproved(uint256 tokenId) external view returns (address) {
        if (_owners[tokenId] == address(0)) revert NonexistentToken();
        return _approvals[tokenId];
    }

    function setApprovalForAll(address operator, bool approved) external {
        _operatorApprovals[msg.sender][operator] = approved;
        emit ApprovalForAll(msg.sender, operator, approved);
    }

    function isApprovedForAll(address holder, address operator) external view returns (bool) {
        return _operatorApprovals[holder][operator];
    }

    function transferFrom(address from, address to, uint256 tokenId) external {
        address o = _owners[tokenId];
        if (o == address(0)) revert NonexistentToken();
        if (from != o) revert NotAuthorized();
        if (to == address(0)) revert ZeroAddress();
        if (msg.sender != o && _approvals[tokenId] != msg.sender && !_operatorApprovals[o][msg.sender]) {
            revert NotAuthorized();
        }
        _approvals[tokenId] = address(0);
        _owners[tokenId] = to;
        badges[tokenId].holder = to;
        _balances[from] -= 1;
        _balances[to] += 1;
        emit Transfer(from, to, tokenId);
    }

    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return interfaceId == 0x80ac58cd || interfaceId == 0x01ffc9a7;
    }
}
